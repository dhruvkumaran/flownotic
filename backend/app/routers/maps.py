from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from pydantic import BaseModel

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.skill_tree import SkillTree, TreeNode, TreeEdge
from app.routers.skill_tree import _map_tree_response
from app import schemas

router = APIRouter(prefix="/api/maps", tags=["maps"])

class BasicMapResponse(BaseModel):
    id: int
    title: str
    updated_at: Optional[str] = None

    class Config:
        from_attributes = True

class ZenMapCreate(BaseModel):
    map_type: str

@router.get("/basic", response_model=List[BasicMapResponse])
def fetch_basic_maps(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Fetch all maps for the user."""
    maps = db.query(SkillTree).filter(
        SkillTree.user_id == current_user.id
    ).all()
    
    result = []
    for m in maps:
        result.append(BasicMapResponse(
            id=m.id,
            title=m.title,
            updated_at=m.updated_at.isoformat() if m.updated_at else None
        ))
    return result

@router.post("/zen/new", response_model=schemas.SkillTreeResponse)
def create_zen_map(payload: ZenMapCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Create a new blank Zen Map."""
    engine_mode_map = {
        "Skill Tree": "skill-tree",
        "Roadmap": "roadmap",
        "Project Flow": "project-flow",
        "Timeline": "timeline"
    }
    engine_mode = engine_mode_map.get(payload.map_type, "skill-tree")
    
    new_map = SkillTree(
        user_id=current_user.id,
        title=f"New {payload.map_type} (Zen Mode)",
        editor_mode="zen",
        engine_mode=engine_mode,
        is_public=False
    )
    db.add(new_map)
    db.commit()
    db.refresh(new_map)
    
    # Add a root node as basic boilerplate JSON/canvas data
    root_node = TreeNode(
        id="root_zen_1",
        tree_id=new_map.id,
        type="default",
        label=payload.map_type,
        position_x=0.0,
        position_y=0.0,
        status="todo"
    )
    db.add(root_node)
    db.commit()
    db.refresh(new_map)
    
    return _map_tree_response(new_map)

@router.patch("/{map_id}/migrate-to-zen", response_model=schemas.SkillTreeResponse)
def migrate_to_zen(map_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Import an existing basic map into Zen mode without creating a duplicate."""
    original = db.query(SkillTree).filter(SkillTree.id == map_id).first()
    if not original:
        raise HTTPException(status_code=404, detail="Map not found")
        
    if original.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to import this map")
        
    original.editor_mode = "zen"
    db.commit()
    db.refresh(original)
    
    return _map_tree_response(original)
