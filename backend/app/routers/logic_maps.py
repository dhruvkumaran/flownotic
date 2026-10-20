"""
Logic Maps Router
=================
Handles CRUD + fork for the three dedicated diagramming engines:
  • Mind Map      (map_type = 'mindmap')
  • Business Flow (map_type = 'businessflow')
  • Org Chart     (map_type = 'orgchart')

Each engine is isolated behind /api/logic-maps/ with map_type acting as
the discriminator, so the frontend can filter/list per engine.
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.core.dependencies import get_current_user, get_current_user_optional
from app.models.user import User
from app.models.logic_map import LogicMap, LogicMapNode, LogicMapEdge
from app import schemas

router = APIRouter(prefix="/api/logic-maps", tags=["logic-maps"])

# ── Helpers ────────────────────────────────────────────────────────────────────

def _map_response(lm: LogicMap) -> schemas.LogicMapResponse:
    nodes = [
        schemas.LogicMapNodeSchema(
            id=n.id,
            type=n.type,
            label=n.label,
            description=n.description,
            icon=n.icon,
            position_x=n.position_x,
            position_y=n.position_y,
            meta=n.meta or {}
        )
        for n in lm.nodes
    ]
    edges = [
        schemas.LogicMapEdgeSchema(
            id=e.id,
            source=e.source_id,
            target=e.target_id,
            label=e.label,
            edge_type=e.edge_type
        )
        for e in lm.edges
    ]
    return schemas.LogicMapResponse(
        id=lm.id,
        user_id=lm.user_id,
        owner_name=lm.user.full_name or lm.user.username if lm.user else "Anonymous",
        title=lm.title,
        description=lm.description,
        is_public=lm.is_public,
        map_type=lm.map_type,
        layout_config=lm.layout_config,
        nodes=nodes,
        edges=edges
    )


def _write_nodes_edges(db: Session, map_id: int, nodes, edges):
    for n in nodes:
        db.add(LogicMapNode(
            id=n.id,
            map_id=map_id,
            type=n.type,
            label=n.label,
            description=n.description,
            icon=n.icon,
            position_x=n.position_x,
            position_y=n.position_y,
            meta=n.meta or {}
        ))
    for e in edges:
        db.add(LogicMapEdge(
            id=e.id,
            map_id=map_id,
            source_id=e.source,
            target_id=e.target,
            label=e.label,
            edge_type=e.edge_type or "default"
        ))


# ── Routes ─────────────────────────────────────────────────────────────────────

@router.post("/", response_model=schemas.LogicMapResponse)
def create_logic_map(
    payload: schemas.LogicMapCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new Logic Map (mind-map / business-flow / org-chart)."""
    lm = LogicMap(
        user_id=current_user.id,
        title=payload.title,
        description=payload.description,
        is_public=payload.is_public,
        map_type=payload.map_type,
        layout_config=payload.layout_config
    )
    db.add(lm)
    db.commit()
    db.refresh(lm)
    _write_nodes_edges(db, lm.id, payload.nodes, payload.edges)
    db.commit()
    db.refresh(lm)
    return _map_response(lm)


@router.get("/", response_model=List[schemas.LogicMapResponse])
def list_logic_maps(
    map_type: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List the current user's logic maps, optionally filtered by map_type."""
    q = db.query(LogicMap).filter(
        (LogicMap.user_id == current_user.id) | (LogicMap.is_public == True)
    )
    if map_type:
        q = q.filter(LogicMap.map_type == map_type)
    return [_map_response(lm) for lm in q.all()]


@router.get("/public", response_model=List[schemas.LogicMapResponse])
def list_public_logic_maps(
    map_type: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """List all public logic maps (marketplace / community blueprints)."""
    q = db.query(LogicMap).filter(LogicMap.is_public == True)
    if map_type:
        q = q.filter(LogicMap.map_type == map_type)
    return [_map_response(lm) for lm in q.all()]


@router.get("/{map_id}", response_model=schemas.LogicMapResponse)
def get_logic_map(
    map_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_optional)
):
    """Get a single logic map by ID (owner or public)."""
    lm = db.query(LogicMap).filter(LogicMap.id == map_id).first()
    if not lm:
        raise HTTPException(status_code=404, detail="Logic Map not found")
    is_owner = current_user and lm.user_id == current_user.id
    if not is_owner and not lm.is_public:
        raise HTTPException(status_code=403, detail="Not authorised")
    return _map_response(lm)


@router.put("/{map_id}", response_model=schemas.LogicMapResponse)
def update_logic_map(
    map_id: int,
    payload: schemas.LogicMapUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Full replace – wipes existing nodes/edges and saves the new canvas."""
    lm = db.query(LogicMap).filter(LogicMap.id == map_id).first()
    if not lm:
        raise HTTPException(status_code=404, detail="Logic Map not found")
    if lm.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorised")

    lm.title = payload.title
    lm.description = payload.description
    lm.is_public = payload.is_public
    lm.map_type = payload.map_type
    lm.layout_config = payload.layout_config

    db.query(LogicMapNode).filter(LogicMapNode.map_id == map_id).delete()
    db.query(LogicMapEdge).filter(LogicMapEdge.map_id == map_id).delete()
    _write_nodes_edges(db, map_id, payload.nodes, payload.edges)

    db.commit()
    db.refresh(lm)
    return _map_response(lm)


@router.post("/{map_id}/fork", response_model=schemas.LogicMapResponse)
def fork_logic_map(
    map_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Duplicate any public logic map into the current user's library."""
    original = db.query(LogicMap).filter(LogicMap.id == map_id).first()
    if not original:
        raise HTTPException(status_code=404, detail="Original not found")
    if not original.is_public and original.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Cannot fork a private map")

    copy = LogicMap(
        user_id=current_user.id,
        title=f"Copy of {original.title}",
        description=original.description,
        is_public=False,
        map_type=original.map_type,
        layout_config=original.layout_config
    )
    db.add(copy)
    db.commit()
    db.refresh(copy)

    for n in original.nodes:
        db.add(LogicMapNode(
            id=n.id, map_id=copy.id, type=n.type, label=n.label,
            description=n.description, icon=n.icon,
            position_x=n.position_x, position_y=n.position_y, meta=n.meta
        ))
    for e in original.edges:
        db.add(LogicMapEdge(
            id=e.id, map_id=copy.id,
            source_id=e.source_id, target_id=e.target_id,
            label=e.label, edge_type=e.edge_type
        ))

    db.commit()
    db.refresh(copy)
    return _map_response(copy)


@router.delete("/{map_id}")
def delete_logic_map(
    map_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete a logic map."""
    lm = db.query(LogicMap).filter(LogicMap.id == map_id).first()
    if not lm:
        raise HTTPException(status_code=404, detail="Logic Map not found")
    if lm.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorised")
    db.delete(lm)
    db.commit()
    return {"message": "Logic Map deleted"}


@router.get("/{map_id}/dagre-config")
def get_dagre_config(
    map_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_optional)
):
    """
    Returns the recommended Dagre layout configuration for a given map.
    The frontend engines use this to auto-wire their layout on load.
    """
    lm = db.query(LogicMap).filter(LogicMap.id == map_id).first()
    if not lm:
        raise HTTPException(status_code=404, detail="Logic Map not found")

    CONFIGS = {
        "mindmap": {
            "rankdir": "LR",        # Left-to-right radial feel
            "nodesep": 60,
            "ranksep": 160,
            "edgeType": "bezier",
            "nodeShape": "Ellipse"
        },
        "businessflow": {
            "rankdir": "TB",        # Top-down process flow
            "nodesep": 80,
            "ranksep": 120,
            "edgeType": "smoothstep",
            "nodeShape": "Rectangle"
        },
        "orgchart": {
            "rankdir": "TB",        # Top-down hierarchy
            "nodesep": 40,
            "ranksep": 100,
            "edgeType": "step",
            "nodeShape": "RoundedRect"
        }
    }

    config = CONFIGS.get(lm.map_type, CONFIGS["mindmap"])
    # Allow the saved layout_config to override defaults
    if lm.layout_config:
        config = {**config, **lm.layout_config}

    return {"map_type": lm.map_type, "dagre_config": config}
