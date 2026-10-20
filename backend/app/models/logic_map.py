from sqlalchemy import Column, Integer, String, Text, Float, ForeignKey, JSON, Boolean, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base


class LogicMap(Base):
    """
    Separate entity for Logic Maps – keeps MindMaps, Business Flows, and
    Organisational Charts isolated from the Skill Tree engine.
    """
    __tablename__ = "logic_maps"

    id          = Column(Integer, primary_key=True, index=True)
    user_id     = Column(Integer, ForeignKey("users.id"))
    workspace_id = Column(Integer, ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=True)

    # 'mindmap' | 'businessflow' | 'orgchart'
    map_type    = Column(String, nullable=False, default="mindmap")

    title       = Column(String, index=True)
    description = Column(Text, nullable=True)
    is_public   = Column(Boolean, default=False)

    # Dagre layout config snapshot (direction, spacing, etc.)
    layout_config = Column(JSON, nullable=True)

    created_at  = Column(DateTime(timezone=True), server_default=func.now())
    updated_at  = Column(DateTime(timezone=True), onupdate=func.now())

    user      = relationship("User", back_populates="logic_maps")
    workspace = relationship("Workspace", back_populates="logic_maps", foreign_keys=[workspace_id])
    nodes     = relationship("LogicMapNode", back_populates="map", cascade="all, delete-orphan")
    edges     = relationship("LogicMapEdge", back_populates="map", cascade="all, delete-orphan")


class LogicMapNode(Base):
    __tablename__ = "logic_map_nodes"

    id      = Column(String, primary_key=True)
    map_id  = Column(Integer, ForeignKey("logic_maps.id"), primary_key=True)

    # Node classification (engine-specific, e.g. 'Topic', 'SubTopic', 'Decision', 'Dept')
    type    = Column(String, nullable=False)
    label   = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    icon    = Column(String, nullable=True)

    position_x  = Column(Float, default=0.0)
    position_y  = Column(Float, default=0.0)

    # Flexible per-engine metadata stored as JSON
    meta    = Column(JSON, default={})

    map = relationship("LogicMap", back_populates="nodes")


class LogicMapEdge(Base):
    __tablename__ = "logic_map_edges"

    id        = Column(String, primary_key=True)
    map_id    = Column(Integer, ForeignKey("logic_maps.id"), primary_key=True)
    source_id = Column(String, nullable=False)
    target_id = Column(String, nullable=False)
    label     = Column(String, nullable=True)
    edge_type = Column(String, default="default")  # 'default' | 'step' | 'smoothstep' | 'bezier'

    map = relationship("LogicMap", back_populates="edges")
