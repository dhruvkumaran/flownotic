from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..core.database import get_db
from ..models.roadmap import Roadmap as RoadmapModel, Node as NodeModel
from ..schemas import Roadmap, RoadmapCreate, NodeResponse, NodeCreate
from ..services.roadmap_service import generate_roadmap_content

router = APIRouter(
    prefix="/api/roadmaps",
    tags=["roadmaps"]
)

@router.get("/", response_model=List[Roadmap])
def read_roadmaps(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    roadmaps = db.query(RoadmapModel).offset(skip).limit(limit).all()
    return roadmaps

@router.post("/", response_model=Roadmap)
def create_roadmap(roadmap: RoadmapCreate, db: Session = Depends(get_db)):
    # If content is empty, generate it using AI
    if not roadmap.content:
        roadmap.content = generate_roadmap_content(roadmap.title)
    
    db_roadmap = RoadmapModel(**roadmap.dict())
    db.add(db_roadmap)
    db.commit()
    db.refresh(db_roadmap)
    return db_roadmap

@router.get("/{roadmap_id}", response_model=Roadmap)
def read_roadmap(roadmap_id: int, db: Session = Depends(get_db)):
    db_roadmap = db.query(RoadmapModel).filter(RoadmapModel.id == roadmap_id).first()
    if db_roadmap is None:
        raise HTTPException(status_code=404, detail="Roadmap not found")
    return db_roadmap

# --- NODE ROUTES ---

@router.post("/nodes/", response_model=NodeResponse)
def create_roadmap_node(node: NodeCreate, db: Session = Depends(get_db)):
    existing_node = db.query(NodeModel).filter(NodeModel.id == node.id).first()
    if existing_node:
        raise HTTPException(status_code=400, detail="Node ID already exists")
    
    new_node = NodeModel(
        id=node.id, 
        label=node.label, 
        status=node.status,
        position_x=node.position_x,
        position_y=node.position_y
    )
    
    db.add(new_node)
    db.commit()
    db.refresh(new_node)
    return new_node

@router.get("/nodes/", response_model=List[NodeResponse])
def get_all_nodes(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    nodes = db.query(NodeModel).offset(skip).limit(limit).all()
    return nodes
