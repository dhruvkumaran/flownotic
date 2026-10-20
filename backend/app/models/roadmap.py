from sqlalchemy import Column, Integer, String, Text, Float
from app.core.database import Base

class Roadmap(Base):
    __tablename__ = "roadmaps"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    content = Column(Text)

class Node(Base):
    __tablename__ = "nodes"

    id = Column(String, primary_key=True, index=True)
    label = Column(String)
    status = Column(String, default="todo") # e.g., 'todo', 'in-progress', 'completed'
    position_x = Column(Float)
    position_y = Column(Float)
