from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, Table
from sqlalchemy.orm import relationship
from app.core.database import Base

# Pivot Table for Community Memberships
community_members = Table(
    "community_members",
    Base.metadata,
    Column("user_id", Integer, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True),
    Column("community_id", Integer, ForeignKey("communities.id", ondelete="CASCADE"), primary_key=True)
)

class Community(Base):
    __tablename__ = "communities"

    id = Column(Integer, primary_key=True, index=True)
    owner_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    name = Column(String, nullable=False)
    slug = Column(String, unique=True, index=True, nullable=False)
    verification_status = Column(String, default="pending") # pending, approved, rejected

    owner = relationship("User", backref="owned_communities")
    channels = relationship("Channel", back_populates="community", cascade="all, delete-orphan")
    members = relationship("User", secondary=community_members, backref="joined_communities")

class Channel(Base):
    __tablename__ = "channels"

    id = Column(Integer, primary_key=True, index=True)
    community_id = Column(Integer, ForeignKey("communities.id", ondelete="CASCADE"), nullable=False)
    name = Column(String, nullable=False)
    is_private = Column(Boolean, default=False)

    community = relationship("Community", back_populates="channels")
