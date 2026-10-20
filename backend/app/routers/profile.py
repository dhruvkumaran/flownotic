from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
import json

from app.core.database import get_db
from app.core import security
from app.core.dependencies import get_current_user
from app.models.user import User

router = APIRouter(prefix="/api/profile", tags=["profile"])


# ── Pydantic Schemas ──────────────────────────────────────────────────────────

class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    username: Optional[str] = None
    headline: Optional[str] = None
    bio: Optional[str] = None
    portfolio_url: Optional[str] = None
    github_url: Optional[str] = None
    linkedin_url: Optional[str] = None
    profile_visibility: Optional[str] = None          # "public"/"private"/"recruiters"
    avatar_url: Optional[str] = None
    active_role: Optional[str] = None                 # "high_school", "undergrad_general", "cs_developer", "freelancer", "corporate"
    theme: Optional[str] = None                       # "light"/"dark"/"system"
    pomodoro_work: Optional[int] = None
    pomodoro_break: Optional[int] = None
    notifications_email_progress: Optional[bool] = None
    notifications_email_jobs: Optional[bool] = None
    notifications_email_billing: Optional[bool] = None
    notifications_push: Optional[bool] = None
    show_focus_hours: Optional[bool] = None
    show_completed_trees: Optional[bool] = None

class PasswordChange(BaseModel):
    current_password: str
    new_password: str

class DeleteAccountPayload(BaseModel):
    confirmation: str   # must equal "DELETE"


# ── GET profile ───────────────────────────────────────────────────────────────

@router.get("/")
def get_profile(current_user: User = Depends(get_current_user)):
    """Return the extended profile for the authenticated user."""
    workspace = current_user.workspaces[0] if current_user.workspaces else None
    prefs = current_user.preferences or {}
    
    # Calculate real-time stats
    total_focus_minutes = sum(s.duration_minutes for s in current_user.focus_sessions)
    total_focus_hours = round(total_focus_minutes / 60, 1)
    active_projects_count = len(current_user.skill_trees)
    
    stats = dict(current_user.stats or {})
    stats.update({
        "total_focus_hours": total_focus_hours,
        "active_projects": active_projects_count,
        "nodes_completed": stats.get("nodes_completed", 0)
    })

    return {
        "id": current_user.id,
        "email": current_user.email,
        "username": current_user.username,
        "full_name": current_user.full_name,
        "headline": prefs.get("headline", ""),
        "bio": prefs.get("bio", ""),
        "portfolio_url": prefs.get("portfolio_url", ""),
        "github_url": prefs.get("github_url", ""),
        "linkedin_url": prefs.get("linkedin_url", ""),
        "profile_visibility": prefs.get("profile_visibility", "public"),
        "avatar_url": current_user.avatar_url or "",
        "active_role": current_user.active_role or "undergrad_general",
        "theme": prefs.get("theme", "dark"),
        "pomodoro_work": workspace.pomodoro_work_time if workspace else prefs.get("pomodoro_work", 25),
        "pomodoro_break": workspace.pomodoro_break_time if workspace else prefs.get("pomodoro_break", 5),
        "notifications_email_progress": prefs.get("notifications_email_progress", True),
        "notifications_email_jobs": prefs.get("notifications_email_jobs", True),
        "notifications_email_billing": prefs.get("notifications_email_billing", True),
        "notifications_push": prefs.get("notifications_push", False),
        "show_focus_hours": prefs.get("show_focus_hours", True),
        "show_completed_trees": prefs.get("show_completed_trees", True),
        "provider": current_user.provider,
        "is_verified": current_user.is_verified,
        "plan": prefs.get("plan", "free"),
        "stats": stats,
        "created_at": current_user.created_at.isoformat() if current_user.created_at else None,
    }


# ── PATCH profile ─────────────────────────────────────────────────────────────

@router.patch("/")
def update_profile(
    payload: ProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update profile fields and preferences."""
    # Update top-level ORM columns
    if payload.full_name is not None:
        current_user.full_name = payload.full_name
    if payload.active_role is not None:
        current_user.active_role = payload.active_role
    if payload.avatar_url is not None:
        current_user.avatar_url = payload.avatar_url
    if payload.username is not None:
        existing = db.query(User).filter(
            User.username == payload.username,
            User.id != current_user.id
        ).first()
        if existing:
            raise HTTPException(status_code=400, detail="Username already taken")
        current_user.username = payload.username

    # Update Workspace based fields (role, pomodoro)
    workspace = current_user.workspaces[0] if current_user.workspaces else None
    if workspace:
        if payload.active_role is not None:
            workspace.role_type = payload.active_role
        if payload.pomodoro_work is not None:
            workspace.pomodoro_work_time = payload.pomodoro_work
        if payload.pomodoro_break is not None:
            workspace.pomodoro_break_time = payload.pomodoro_break

    # All other fields go into the JSON `preferences` column
    prefs = dict(current_user.preferences or {})
    field_map = {
        "headline": payload.headline,
        "bio": payload.bio,
        "portfolio_url": payload.portfolio_url,
        "github_url": payload.github_url,
        "linkedin_url": payload.linkedin_url,
        "profile_visibility": payload.profile_visibility,
        "avatar_url": payload.avatar_url,
        "theme": payload.theme,
        "notifications_email_progress": payload.notifications_email_progress,
        "notifications_email_jobs": payload.notifications_email_jobs,
        "notifications_email_billing": payload.notifications_email_billing,
        "notifications_push": payload.notifications_push,
        "show_focus_hours": payload.show_focus_hours,
        "show_completed_trees": payload.show_completed_trees,
    }
    for key, value in field_map.items():
        if value is not None:
            prefs[key] = value

    current_user.preferences = prefs
    db.commit()
    db.refresh(current_user)
    return {"message": "Profile updated successfully"}


# ── POST change-password ──────────────────────────────────────────────────────

@router.post("/change-password")
def change_password(
    payload: PasswordChange,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Allow email/password users to change their password."""
    if current_user.provider != "local":
        raise HTTPException(
            status_code=400,
            detail="Password management is only available for email accounts."
        )
    if not current_user.hashed_password:
        raise HTTPException(status_code=400, detail="No password set on this account.")
    if not security.verify_password(payload.current_password, current_user.hashed_password):
        raise HTTPException(status_code=400, detail="Current password is incorrect.")
    if len(payload.new_password) < 8:
        raise HTTPException(status_code=400, detail="New password must be at least 8 characters.")

    current_user.hashed_password = security.get_password_hash(payload.new_password)
    db.commit()
    return {"message": "Password changed successfully"}


# ── GET export-data ───────────────────────────────────────────────────────────

@router.get("/export-data")
def export_data(current_user: User = Depends(get_current_user)):
    """Export all user data as JSON."""
    export = {
        "id": current_user.id,
        "email": current_user.email,
        "username": current_user.username,
        "full_name": current_user.full_name,
        "provider": current_user.provider,
        "is_verified": current_user.is_verified,
        "is_active": current_user.is_active,
        "stats": current_user.stats,
        "preferences": current_user.preferences,
        "created_at": current_user.created_at.isoformat() if current_user.created_at else None,
    }
    return JSONResponse(
        content=export,
        headers={"Content-Disposition": "attachment; filename=flownotic_export.json"},
    )


# ── DELETE account ────────────────────────────────────────────────────────────

@router.delete("/delete-account")
def delete_account(
    payload: DeleteAccountPayload,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Permanently delete the authenticated user's account."""
    if payload.confirmation != "DELETE":
        raise HTTPException(status_code=400, detail="Type DELETE to confirm account deletion.")
    db.delete(current_user)
    db.commit()
    return {"message": "Account permanently deleted."}
