from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.workspace import Workspace

router = APIRouter(prefix="/api/users", tags=["users"])

class OnboardingSetupPayload(BaseModel):
    role_type: str
    show_finance_tracker: bool = False
    show_sleep_tracker: bool = False
    show_job_feed: bool = True
    pomodoro_work_time: int = 50
    pomodoro_break_time: int = 10

class WorkspaceResponse(BaseModel):
    id: int
    user_id: int
    name: str
    role_type: str
    show_finance_tracker: bool
    show_sleep_tracker: bool
    show_job_feed: bool
    pomodoro_work_time: int
    pomodoro_break_time: int
    
    class Config:
        from_attributes = True

class OnboardingResponse(BaseModel):
    user: dict
    workspace: WorkspaceResponse

@router.post("/onboarding-setup", response_model=OnboardingResponse)
def onboarding_setup(
    payload: OnboardingSetupPayload,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.is_onboarded:
        raise HTTPException(status_code=400, detail="User is already onboarded")
        
    valid_roles = ["high_school", "undergrad_general", "cs_developer", "freelancer", "corporate"]
    if payload.role_type not in valid_roles:
        raise HTTPException(status_code=400, detail="Invalid role_type")

    new_workspace = Workspace(
        user_id=current_user.id,
        name="My Workspace",
        role_type=payload.role_type,
        show_finance_tracker=payload.show_finance_tracker,
        show_sleep_tracker=payload.show_sleep_tracker,
        show_job_feed=payload.show_job_feed,
        pomodoro_work_time=payload.pomodoro_work_time,
        pomodoro_break_time=payload.pomodoro_break_time
    )
    
    current_user.is_onboarded = True
    
    db.add(new_workspace)
    db.commit()
    db.refresh(new_workspace)
    db.refresh(current_user)
    
    user_dict = {
        "id": current_user.id,
        "email": current_user.email,
        "username": current_user.username,
        "full_name": current_user.full_name,
        "is_onboarded": current_user.is_onboarded,
        "provider": current_user.provider,
        "is_verified": current_user.is_verified,
        "created_at": current_user.created_at.isoformat() if current_user.created_at else None,
    }
    
    return OnboardingResponse(user=user_dict, workspace=new_workspace)
