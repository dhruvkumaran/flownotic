from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.studio import UserNote, FocusSession
import pydantic
from datetime import datetime

router = APIRouter(prefix="/api/studio", tags=["studio"])

# Schemas
class NoteBase(pydantic.BaseModel):
    title: str = "Untitled Note"
    content: str = ""

class NoteCreate(NoteBase):
    pass

class NoteUpdate(NoteBase):
    pass

class NoteResponse(NoteBase):
    id: int
    updated_at: datetime
    class Config:
        from_attributes = True

class FocusSessionCreate(pydantic.BaseModel):
    duration_minutes: int
    task_label: str = None

class FocusSessionResponse(pydantic.BaseModel):
    id: int
    duration_minutes: int
    task_label: str = None
    completed_at: datetime
    class Config:
        from_attributes = True

# --- Notes Endpoints ---
@router.post("/notes", response_model=NoteResponse)
def create_note(note: NoteCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    db_note = UserNote(user_id=user.id, **note.dict())
    db.add(db_note)
    db.commit()
    db.refresh(db_note)
    return db_note

@router.get("/notes", response_model=List[NoteResponse])
def get_notes(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.query(UserNote).filter(UserNote.user_id == user.id).order_by(UserNote.updated_at.desc()).all()

@router.put("/notes/{note_id}", response_model=NoteResponse)
def update_note(note_id: int, note_update: NoteUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    db_note = db.query(UserNote).filter(UserNote.id == note_id, UserNote.user_id == user.id).first()
    if not db_note:
        raise HTTPException(status_code=404, detail="Note not found")
    
    db_note.title = note_update.title
    db_note.content = note_update.content
    db.commit()
    db.refresh(db_note)
    return db_note

@router.delete("/notes/{note_id}")
def delete_note(note_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    db_note = db.query(UserNote).filter(UserNote.id == note_id, UserNote.user_id == user.id).first()
    if not db_note:
        raise HTTPException(status_code=404, detail="Note not found")
    db.delete(db_note)
    db.commit()
    return {"message": "Note deleted"}

# --- Focus Endpoints ---
@router.post("/focus", response_model=FocusSessionResponse)
def log_focus_session(session: FocusSessionCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    db_session = FocusSession(user_id=user.id, **session.dict())
    db.add(db_session)
    db.commit()
    db.refresh(db_session)
    return db_session

@router.get("/focus", response_model=List[FocusSessionResponse])
def get_focus_history(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.query(FocusSession).filter(FocusSession.user_id == user.id).order_by(FocusSession.completed_at.desc()).all()
