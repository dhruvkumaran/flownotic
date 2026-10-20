from sqlalchemy import Column, Integer, String, Text, Float, ForeignKey, JSON, Boolean, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

class SkillTree(Base):
    __tablename__ = "skill_trees"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    workspace_id = Column(Integer, ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=True)
    title = Column(String, index=True)
    description = Column(Text, nullable=True)
    is_public = Column(Boolean, default=False)
    engine_mode = Column(String, default="skill-tree") # "skill-tree", "roadmap", "project-flow"
    editor_mode = Column(String, default="basic") # "basic", "zen"
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    user = relationship("User", back_populates="skill_trees")
    workspace = relationship("Workspace", back_populates="skill_trees")
    nodes = relationship("TreeNode", back_populates="tree", cascade="all, delete-orphan")
    edges = relationship("TreeEdge", back_populates="tree", cascade="all, delete-orphan")

class TreeNode(Base):
    __tablename__ = "tree_nodes"

    id = Column(String, primary_key=True) 
    tree_id = Column(Integer, ForeignKey("skill_trees.id"), primary_key=True)
    
    type = Column(String) # e.g., "Language", "Concept", "Project Milestone", "Exam Date"
    label = Column(String)
    description = Column(Text, nullable=True)
    estimated_hours = Column(Float, default=0.0)
    resource_links = Column(JSON, default=[]) # List of {"title": str, "url": str}
    position_x = Column(Float)
    position_y = Column(Float)
    status = Column(String, default="todo") # "todo", "in-progress", "completed"
    due_date = Column(DateTime, nullable=True) # For Deadlines / Radar
    progress_notes = Column(Text, nullable=True) # For user logs/notes in Workspace
    icon = Column(String, nullable=True)
    shape = Column(String, default="Rectangle")
    color = Column(String, nullable=True)
    max_connections = Column(Integer, default=1)
    is_deadline = Column(Boolean, default=False)
    is_critical = Column(Boolean, default=False)

    tree = relationship("SkillTree", back_populates="nodes")

class TreeEdge(Base):
    __tablename__ = "tree_edges"

    id = Column(String, primary_key=True)
    tree_id = Column(Integer, ForeignKey("skill_trees.id"), primary_key=True)
    source_id = Column(String)
    target_id = Column(String)

    tree = relationship("SkillTree", back_populates="edges")
