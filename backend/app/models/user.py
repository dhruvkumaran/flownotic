from sqlalchemy import Column, Integer, String, Boolean, DateTime, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from sqlalchemy import event
from app.core.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, index=True, nullable=True)
    hashed_password = Column(String, nullable=True)
    full_name = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    is_onboarded = Column(Boolean, default=False)
    is_admin = Column(Boolean, default=False)
    otp_code = Column(String, nullable=True)
    otp_expires_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    provider = Column(String, default="local") # "local", "google", "github"
    provider_id = Column(String, nullable=True)
    stats = Column(JSON, default={
        "nodes_completed": 0,
        "nodes_in_progress": 0,
        "jobs_matched": 0,
        "ai_chats": 0,
        "selected_domain": 0
    })
    preferences = Column(JSON, default={})
    active_skill_tree_id = Column(Integer, nullable=True)
    active_roadmap_id = Column(Integer, nullable=True)
    active_project_id = Column(Integer, nullable=True)
    active_timeline_id = Column(Integer, nullable=True)
    active_role = Column(String, default="undergrad_general")
    avatar_url = Column(String, nullable=True)
    plan_tier = Column(String, default="free")
    system_role = Column(String, default="standard") # standard, community_owner, admin_associate, superadmin

    skill_trees = relationship("SkillTree", back_populates="user", cascade="all, delete-orphan")
    logic_maps = relationship("LogicMap", back_populates="user", cascade="all, delete-orphan")
    notes = relationship("UserNote", back_populates="user", cascade="all, delete-orphan")
    focus_sessions = relationship("FocusSession", back_populates="user", cascade="all, delete-orphan")
    guilds = relationship("Guild", secondary="guild_members", back_populates="members")
    workspaces = relationship("Workspace", back_populates="owner", cascade="all, delete-orphan")
    subscriptions = relationship("Subscription", back_populates="user", cascade="all, delete-orphan")
    transactions = relationship("Transaction", back_populates="user", cascade="all, delete-orphan")

    @property
    def show_ads(self) -> bool:
        return self.plan_tier == "free" or self.plan_tier is None



