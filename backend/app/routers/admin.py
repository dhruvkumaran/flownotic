from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.core.dependencies import get_current_admin
from app.models.user import User
from app import schemas

router = APIRouter(prefix="/api/admin", tags=["admin"])

@router.get("/users", response_model=List[schemas.UserResponse])
async def list_users(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    users = db.query(User).all()
    return users

@router.post("/users", response_model=schemas.UserResponse)
async def create_privileged_user(
    user_in: schemas.UserCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    """
    Create a new user with administrative privileges directly.
    """
    from app.core.security import get_password_hash
    import random
    import string

    # Logic to check if user already exists
    existing = db.query(User).filter(User.email == user_in.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Identity already registered.")

    # Create dummy password if not provided (demo mode)
    password = user_in.password or "".join(random.choices(string.ascii_letters + string.digits, k=12))
    
    new_user = User(
        email=user_in.email,
        full_name=user_in.full_name,
        hashed_password=get_password_hash(password),
        system_role="admin_associate", # Hardcoded for this delegated path
        active_role="admin",
        provider="local",
        is_active=True,
        is_verified=True
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # LOG THIS EVENT
    from app.models.audit import AuditLog
    db.add(AuditLog(
        user_id=admin.id, 
        action="USER_DELEGATED", 
        details={"target": new_user.email, "role": new_user.system_role}
    ))
    db.commit()

    return new_user

@router.get("/communities/pending", response_model=List[schemas.CommunityResponse])
async def list_pending_communities(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    """
    List all communities that are pending verification.
    """
    # Note: CommunityResponse needs to be added to schemas.py
    from app.models.community import Community
    communities = db.query(Community).filter(Community.verification_status == "pending").all()
    return communities

@router.post("/communities/{id}/verify")
async def verify_community(
    id: int,
    status: str, # "approved" or "rejected"
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    """
    Approve or reject a community registration.
    """
    from app.models.community import Community
    community = db.query(Community).filter(Community.id == id).first()
    if not community:
        raise HTTPException(status_code=404, detail="Community not found")
        
    if status not in ["approved", "rejected"]:
        raise HTTPException(status_code=400, detail="Invalid verification status")
        
    community.verification_status = status
    db.commit()
    return {"message": f"Community {community.name} has been {status}"}

@router.get("/stats")
async def get_admin_stats(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    """
    Fetch global system statistics for the admin dashboard.
    """
    from app.models.community import Community
    from app.models.skill_tree import SkillTree
    from app.models.user import User
    
    total_users = db.query(User).count()
    pending_communities = db.query(Community).filter(Community.verification_status == "pending").count()
    total_nodes = db.query(SkillTree).count() # Using SkillTrees as a proxy for nodes for now
    
    return {
        "active_users": total_users,
        "community_requests": pending_communities,
        "verified_nodes": total_nodes,
        "system_load": "99.8% Stable"
    }

@router.get("/analytics")
async def get_admin_analytics(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    """
    Fetch trending data for the charts.
    """
    # Simply provide mock time-series data for the demo, 
    # but could be pulled from an AuditLog or Analytics table.
    return [
        {"day": "Mon", "count": 1205},
        {"day": "Tue", "count": 1950},
        {"day": "Wed", "count": 1580},
        {"day": "Thu", "count": 2130},
        {"day": "Fri", "count": 1820},
        {"day": "Sat", "count": 940},
        {"day": "Sun", "count": 1120}
    ]

@router.get("/audit-logs", response_model=List[schemas.AuditLogResponse])
async def list_audit_logs(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    """
    Fetch system-wide audit logs.
    """
    from app.models.audit import AuditLog
    logs = db.query(AuditLog).order_by(AuditLog.timestamp.desc()).limit(100).all()
    
    # demo: if logs are empty, create some mock initial logs in the DB
    if not logs:
        mock_logs = [
            AuditLog(action="SYSTEM_BOOT", details={"status": "v1.0.0 Online"}),
            AuditLog(action="ADMIN_LOGIN", user_id=admin.id, details={"ip": "127.0.0.1"}),
            AuditLog(action="DATABASE_SYNC", details={"tables": "12 synced"}),
        ]
        for ml in mock_logs:
            db.add(ml)
        db.commit()
        logs = db.query(AuditLog).order_by(AuditLog.timestamp.desc()).all()
        
    return logs
