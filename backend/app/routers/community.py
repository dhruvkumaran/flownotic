from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.community import Community, community_members
from app.models.user import User
from app import schemas

router = APIRouter(prefix="/api/communities", tags=["communities"])

@router.get("/", response_model=List[schemas.CommunityResponse])
async def list_communities(db: Session = Depends(get_db)):
    """List all verified communities for users to join."""
    return db.query(Community).filter(Community.verification_status == "approved").all()

@router.post("/{community_id}/join")
async def join_community(
    community_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Adds the current user to a community's membership list."""
    community = db.query(Community).filter(Community.id == community_id).first()
    if not community:
        raise HTTPException(status_code=404, detail="Community not found")
        
    if community.verification_status != "approved":
        raise HTTPException(status_code=403, detail="Cannot join unverified community")

    # Check if already a member
    is_member = db.query(community_members).filter(
        community_members.c.user_id == current_user.id,
        community_members.c.community_id == community_id
    ).first()
    
    if is_member:
        return {"message": "Already a member"}

    # Add to pivot table
    db.execute(
        community_members.insert().values(
            user_id=current_user.id,
            community_id=community_id
        )
    )
    db.commit()
    
    return {"message": f"Successfully joined {community.name}"}

@router.get("/me", response_model=List[schemas.CommunityResponse])
async def get_my_communities(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Returns a list of communities the user has joined."""
    # This relies on the 'joined_communities' backref in User model via community_members pivot
    return current_user.joined_communities
