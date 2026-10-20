from sqlalchemy import Column, Integer, String, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from app.core.database import Base

class Workspace(Base):
    __tablename__ = "workspaces"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    name = Column(String, default="My Workspace")
    role_type = Column(String, default="cs_developer")
    
    show_finance_tracker = Column(Boolean, default=False)
    show_sleep_tracker = Column(Boolean, default=False)
    show_job_feed = Column(Boolean, default=True)
    pomodoro_work_time = Column(Integer, default=50)
    pomodoro_break_time = Column(Integer, default=10)

    owner = relationship("User", back_populates="workspaces")
    skill_trees = relationship("SkillTree", back_populates="workspace", cascade="all, delete-orphan")
    logic_maps = relationship("LogicMap", back_populates="workspace", cascade="all, delete-orphan", foreign_keys="LogicMap.workspace_id")
