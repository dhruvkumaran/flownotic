from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.network import Guild, ChatMessage
import pydantic
from datetime import datetime

router = APIRouter(prefix="/api/network", tags=["network"])

# Schemas
class GuildBase(pydantic.BaseModel):
    name: str
    description: str = None
    domain: str
    icon_type: str = "Globe"

class GuildResponse(GuildBase):
    id: int
    member_count: int = 0
    is_member: bool = False
    class Config:
        from_attributes = True

class ChatMessageCreate(pydantic.BaseModel):
    content: str
    receiver_id: int = None
    guild_id: int = None

class ChatMessageResponse(pydantic.BaseModel):
    id: int
    sender_id: int
    sender_name: str = None
    content: str
    timestamp: datetime
    class Config:
        from_attributes = True

# --- Guild Endpoints ---
@router.get("/guilds", response_model=List[GuildResponse])
def list_guilds(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    guilds = db.query(Guild).all()
    res = []
    for g in guilds:
        gr = GuildResponse.from_orm(g)
        gr.member_count = len(g.members)
        gr.is_member = user in g.members
        res.append(gr)
    return res

@router.post("/guilds/{guild_id}/join")
def join_guild(guild_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    guild = db.query(Guild).filter(Guild.id == guild_id).first()
    if not guild:
         raise HTTPException(status_code=404, detail="Guild not found")
    if user not in guild.members:
        guild.members.append(user)
        db.commit()
    return {"message": "Joined guild successfully"}

# --- Chat Endpoints ---
@router.get("/chats/{guild_id}/messages", response_model=List[ChatMessageResponse])
def get_guild_messages(guild_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    # Check membership
    guild = db.query(Guild).filter(Guild.id == guild_id).first()
    if not guild or user not in guild.members:
         raise HTTPException(status_code=403, detail="Not a member of this guild")
    
    messages = db.query(ChatMessage).filter(ChatMessage.guild_id == guild_id).order_by(ChatMessage.timestamp.asc()).all()
    res = []
    for m in messages:
        mr = ChatMessageResponse.from_orm(m)
        mr.sender_name = m.sender.username or m.sender.full_name
        res.append(mr)
    return res

@router.post("/chats/{guild_id}/messages", response_model=ChatMessageResponse)
def send_guild_message(guild_id: int, msg: ChatMessageCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    # Check membership
    guild = db.query(Guild).filter(Guild.id == guild_id).first()
    if not guild or user not in guild.members:
         raise HTTPException(status_code=403, detail="Not a member of this guild")
    
    db_msg = ChatMessage(sender_id=user.id, guild_id=guild_id, content=msg.content)
    db.add(db_msg)
    db.commit()
    db.refresh(db_msg)
    
    mr = ChatMessageResponse.from_orm(db_msg)
    mr.sender_name = user.username or user.full_name
    return mr

# --- Internal: Seed Guilds ---
@router.post("/guilds/seed", include_in_schema=False)
def seed_guilds(db: Session = Depends(get_db)):
    guild_data = [
        {"name": "Frontend Titans", "domain": "Frontend", "description": "Master React, Vue, and the Art of UI."},
        {"name": "Backend Architects", "domain": "Backend", "description": "Scalable systems and database wizardry."},
        {"name": "AI Pathfinders", "domain": "AI", "description": "Navigating the frontier of LLMs and Neural Networks."},
        {"name": "DevOps Engineers", "domain": "DevOps", "description": "The elite guard of deployment and automation."}
    ]
    for gd in guild_data:
        if not db.query(Guild).filter(Guild.name == gd["name"]).first():
            db.add(Guild(**gd))
    db.commit()
    return {"message": "Guilds seeded"}
