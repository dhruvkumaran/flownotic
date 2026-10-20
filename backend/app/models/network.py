from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime, Table
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

# Many-to-many junction for Guild Membership
guild_members = Table(
    "guild_members",
    Base.metadata,
    Column("user_id", Integer, ForeignKey("users.id"), primary_key=True),
    Column("guild_id", Integer, ForeignKey("guilds.id"), primary_key=True)
)

class Guild(Base):
    __tablename__ = "guilds"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    description = Column(Text, nullable=True)
    domain = Column(String, index=True) # e.g. "Frontend", "Backend", "AI"
    icon_type = Column(String, default="Globe")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    members = relationship("User", secondary=guild_members, back_populates="guilds")

class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(Integer, primary_key=True, index=True)
    sender_id = Column(Integer, ForeignKey("users.id"))
    receiver_id = Column(Integer, ForeignKey("users.id"), nullable=True) # For direct chats
    guild_id = Column(Integer, ForeignKey("guilds.id"), nullable=True)   # For group/guild chats
    content = Column(Text)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())

    sender = relationship("User", foreign_keys=[sender_id])
