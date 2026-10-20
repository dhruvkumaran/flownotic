from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.core.dependencies import get_current_user, get_current_user_optional
from app.models.user import User
from app.models.skill_tree import SkillTree, TreeNode, TreeEdge
from app.core.billing_limits import check_tier_limit
from app import schemas

router = APIRouter(prefix="/api/skill-trees", tags=["skill-trees"])

@router.post("/", response_model=schemas.SkillTreeResponse)
def save_skill_tree(
    tree_in: schemas.SkillTreeCreate, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    """Serialization Function (Save): Saves the React Flow JSON to PostgreSQL."""
    engine_mode = tree_in.engine_mode or 'skill-tree'
    limit_key_map = {
        'skill-tree': 'skill_trees',
        'roadmap': 'roadmaps',
        'project-flow': 'projects',
        'timeline': 'timelines'
    }
    entity_key = limit_key_map.get(engine_mode, 'skill_trees')
    current_count = db.query(SkillTree).filter(
        SkillTree.user_id == current_user.id,
        SkillTree.engine_mode == engine_mode
    ).count()
    check_tier_limit(db, current_user, entity_key, current_count)

    new_tree = SkillTree(
        user_id=current_user.id,
        title=tree_in.title,
        description=tree_in.description,
        is_public=tree_in.is_public,
        engine_mode=tree_in.engine_mode,
        editor_mode=tree_in.editor_mode or "basic"
    )
    db.add(new_tree)
    db.commit()
    db.refresh(new_tree)
    
    for node_schema in tree_in.nodes:
        new_node = TreeNode(
            id=node_schema.id,
            tree_id=new_tree.id,
            type=node_schema.type,
            label=node_schema.label,
            description=node_schema.description,
            estimated_hours=node_schema.estimated_hours,
            resource_links=node_schema.resource_links,
            position_x=node_schema.position_x,
            position_y=node_schema.position_y,
            status=node_schema.status,
            due_date=node_schema.due_date if node_schema.due_date else None,
            shape=node_schema.shape,
            color=node_schema.color,
            max_connections=node_schema.max_connections,
            progress_notes=node_schema.progress_notes,
            is_deadline=node_schema.is_deadline,
            is_critical=node_schema.is_critical
        )
        db.add(new_node)
    
    for edge_schema in tree_in.edges:
        new_edge = TreeEdge(
            id=edge_schema.id,
            tree_id=new_tree.id,
            source_id=edge_schema.source,
            target_id=edge_schema.target
        )
        db.add(new_edge)
    
    db.commit()
    db.refresh(new_tree)
    return _map_tree_response(new_tree)


@router.get("/public", response_model=List[schemas.SkillTreeResponse])
def list_public_skill_trees(db: Session = Depends(get_db)):
    """Lists all public trees (Marketplace)."""
    trees = db.query(SkillTree).filter(SkillTree.is_public == True).all()
    return [_map_tree_response(t) for t in trees]

@router.get("/", response_model=List[schemas.SkillTreeResponse])
def list_skill_trees(
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    """Lists trees owned by the user or public ones."""
    trees = db.query(SkillTree).filter(
        (SkillTree.user_id == current_user.id) | (SkillTree.is_public == True)
    ).all()
    return [_map_tree_response(t) for t in trees]

@router.get("/{tree_id}", response_model=schemas.SkillTreeResponse)
def get_skill_tree(
    tree_id: int, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user_optional)
):
    """Deserialization Function (Load): Rebuilds the exact JSON structure React Flow expects."""
    tree = db.query(SkillTree).filter(SkillTree.id == tree_id).first()
    if not tree:
        raise HTTPException(status_code=404, detail="Skill Tree not found")
    
    # Allow access if owner OR if tree is public
    is_owner = current_user and tree.user_id == current_user.id
    if not is_owner and not tree.is_public:
        raise HTTPException(status_code=403, detail="Not authorized to access this tree")
    
    return _map_tree_response(tree)

@router.put("/{tree_id}", response_model=schemas.SkillTreeResponse)
def update_skill_tree(
    tree_id: int,
    tree_in: schemas.SkillTreeUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Updates an existing skill tree by replacing its nodes and edges."""
    tree = db.query(SkillTree).filter(SkillTree.id == tree_id).first()
    if not tree:
        raise HTTPException(status_code=404, detail="Skill Tree not found")
    
    if tree.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to edit this tree")
    
    tree.title = tree_in.title
    tree.description = tree_in.description
    tree.is_public = tree_in.is_public
    tree.engine_mode = tree_in.engine_mode
    if tree_in.editor_mode:
        tree.editor_mode = tree_in.editor_mode
    
    # Ensure active tracker slot aligns with new engine_mode if currently active
    is_active = (
        current_user.active_skill_tree_id == tree_id or
        current_user.active_roadmap_id == tree_id or
        current_user.active_project_id == tree_id or
        current_user.active_timeline_id == tree_id
    )
    if is_active:
        if current_user.active_skill_tree_id == tree_id:
            current_user.active_skill_tree_id = None
        if current_user.active_roadmap_id == tree_id:
            current_user.active_roadmap_id = None
        if current_user.active_project_id == tree_id:
            current_user.active_project_id = None
        if current_user.active_timeline_id == tree_id:
            current_user.active_timeline_id = None

        if tree_in.engine_mode == 'roadmap':
            current_user.active_roadmap_id = tree_id
        elif tree_in.engine_mode == 'project-flow':
            current_user.active_project_id = tree_id
        elif tree_in.engine_mode == 'timeline':
            current_user.active_timeline_id = tree_id
        else:
            current_user.active_skill_tree_id = tree_id
    
    # Clear old nodes and edges
    db.query(TreeNode).filter(TreeNode.tree_id == tree_id).delete()
    db.query(TreeEdge).filter(TreeEdge.tree_id == tree_id).delete()
    
    # Insert new ones
    for node_schema in tree_in.nodes:
        new_node = TreeNode(
            id=node_schema.id,
            tree_id=tree_id,
            type=node_schema.type,
            label=node_schema.label,
            description=node_schema.description,
            estimated_hours=node_schema.estimated_hours,
            resource_links=node_schema.resource_links,
            position_x=node_schema.position_x,
            position_y=node_schema.position_y,
            status=node_schema.status,
            due_date=node_schema.due_date if node_schema.due_date else None,
            shape=node_schema.shape,
            color=node_schema.color,
            max_connections=node_schema.max_connections,
            progress_notes=node_schema.progress_notes,
            is_deadline=node_schema.is_deadline,
            is_critical=node_schema.is_critical
        )
        db.add(new_node)
    
    for edge_schema in tree_in.edges:
        new_edge = TreeEdge(
            id=edge_schema.id,
            tree_id=tree_id,
            source_id=edge_schema.source,
            target_id=edge_schema.target
        )
        db.add(new_edge)
    
    db.commit()
    db.refresh(tree)
    return _map_tree_response(tree)

@router.post("/{tree_id}/fork", response_model=schemas.SkillTreeResponse)
def fork_skill_tree(
    tree_id: int, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    """The Forking Engine (Clone): Duplicates the entire tree structure for the current user."""
    original_tree = db.query(SkillTree).filter(SkillTree.id == tree_id).first()
    if not original_tree:
        raise HTTPException(status_code=404, detail="Original tree not found")
    
    if not original_tree.is_public and original_tree.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Cannot fork a private tree")

    engine_mode = original_tree.engine_mode or 'skill-tree'
    limit_key_map = {
        'skill-tree': 'skill_trees',
        'roadmap': 'roadmaps',
        'project-flow': 'projects',
        'timeline': 'timelines'
    }
    entity_key = limit_key_map.get(engine_mode, 'skill_trees')
    current_count = db.query(SkillTree).filter(
        SkillTree.user_id == current_user.id,
        SkillTree.engine_mode == engine_mode
    ).count()
    check_tier_limit(db, current_user, entity_key, current_count)

    new_tree = SkillTree(
        user_id=current_user.id,
        title=f"Copy of {original_tree.title}",
        description=original_tree.description,
        is_public=False,
        engine_mode=original_tree.engine_mode
    )
    db.add(new_tree)
    db.commit()
    db.refresh(new_tree)
    
    for node in original_tree.nodes:
        new_node = TreeNode(
            id=node.id,
            tree_id=new_tree.id,
            type=node.type,
            label=node.label,
            description=node.description,
            estimated_hours=node.estimated_hours,
            resource_links=node.resource_links,
            position_x=node.position_x,
            position_y=node.position_y,
            status="todo", # Reset progress
            due_date=node.due_date,
            shape=node.shape,
            color=node.color,
            max_connections=node.max_connections,
            progress_notes=node.progress_notes
        )
        db.add(new_node)
    
    for edge in original_tree.edges:
        new_edge = TreeEdge(
            id=edge.id,
            tree_id=new_tree.id,
            source_id=edge.source_id,
            target_id=edge.target_id
        )
        db.add(new_edge)
    
    db.commit()
    db.refresh(new_tree)
    return _map_tree_response(new_tree)

@router.delete("/{tree_id}")
def delete_skill_tree(
    tree_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Deletes a skill tree."""
    tree = db.query(SkillTree).filter(SkillTree.id == tree_id).first()
    if not tree:
        raise HTTPException(status_code=404, detail="Skill Tree not found")
    
    if tree.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to delete this tree")
    
    db.delete(tree)
    db.commit()
    return {"message": "Skill Tree deleted successfully"}

@router.post("/{tree_id}/activate")
def set_active_tree(
    tree_id: int, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    """Sets a skill tree as active for the user dashboard."""
    tree = db.query(SkillTree).filter(SkillTree.id == tree_id).first()
    if not tree:
        raise HTTPException(status_code=404, detail="Skill Tree not found")
    
    if tree.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    if current_user.active_skill_tree_id == tree_id:
        current_user.active_skill_tree_id = None
    if current_user.active_roadmap_id == tree_id:
        current_user.active_roadmap_id = None
    if current_user.active_project_id == tree_id:
        current_user.active_project_id = None
    if current_user.active_timeline_id == tree_id:
        current_user.active_timeline_id = None
    
    if tree.engine_mode == 'roadmap':
        current_user.active_roadmap_id = tree_id
    elif tree.engine_mode == 'project-flow':
        current_user.active_project_id = tree_id
    elif tree.engine_mode == 'timeline':
        current_user.active_timeline_id = tree_id
    else:
        current_user.active_skill_tree_id = tree_id
        
    db.commit()
    return {"message": f"Tree {tree_id} set as active"}

@router.patch("/{tree_id}/nodes/{node_id}/status")
def update_node_status(
    tree_id: int,
    node_id: str,
    status_update: dict, # {"status": "todo"|"in-progress"|"completed", "notes": "..."}
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Updates the status and notes of a specific node in a tree."""
    tree = db.query(SkillTree).filter(SkillTree.id == tree_id).first()
    if not tree or tree.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Tree not found or access denied")
    
    node = db.query(TreeNode).filter(TreeNode.tree_id == tree_id, TreeNode.id == node_id).first()
    if not node:
        raise HTTPException(status_code=404, detail="Node not found")
    
    if "status" in status_update:
        node.status = status_update["status"]
    if "notes" in status_update:
        node.progress_notes = status_update["notes"]
        
    db.commit()
    return {"message": "Node updated successfully"}

def _map_tree_response(tree: SkillTree) -> schemas.SkillTreeResponse:

    """Helper to map model to schema because of field name differences (source vs source_id)."""
    nodes = [
        schemas.TreeNodeSchema(
            id=n.id,
            type=n.type,
            label=n.label,
            description=n.description,
            estimated_hours=n.estimated_hours,
            resource_links=n.resource_links,
            position_x=n.position_x,
            position_y=n.position_y,
            status=n.status,
            due_date=str(n.due_date) if n.due_date else None,
            progress_notes=n.progress_notes,
            shape=n.shape,
            color=n.color,
            max_connections=n.max_connections,
            is_deadline=n.is_deadline,
            is_critical=n.is_critical
        ) for n in tree.nodes
    ]
    
    edges = [
        schemas.TreeEdgeSchema(
            id=e.id,
            source=e.source_id,
            target=e.target_id
        ) for e in tree.edges
    ]
    
    return schemas.SkillTreeResponse(
        id=tree.id,
        user_id=tree.user_id,
        owner_name=tree.user.full_name or tree.user.username if tree.user else "Anonymous",
        title=tree.title,
        description=tree.description,
        is_public=tree.is_public,
        engine_mode=tree.engine_mode,
        editor_mode=tree.editor_mode or "basic",
        nodes=nodes,
        edges=edges
    )
