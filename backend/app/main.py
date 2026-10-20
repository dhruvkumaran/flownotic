from fastapi import FastAPI, Depends, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel

# STRICT ABSOLUTE IMPORTS
from app.core.database import engine, Base, get_db, run_migrations
from app.models import roadmap, job, user, skill_tree, workspace, billing, community, audit, logic_map
from app import schemas
from app.routers import (
    auth, profile, skill_tree as skill_tree_router, studio, 
    network, users, billing as billing_router, admin, 
    community as community_router, jobs, roadmaps,
    logic_maps as logic_maps_router, maps
)
from app.services.rag_agent import rag_agent
from app.core.limiter import limiter, _rate_limit_exceeded_handler, RateLimitExceeded
from app.core.init_db import init_superuser

# Initialize Database Schema
run_migrations()
Base.metadata.create_all(bind=engine)
init_superuser()

# Initialize the FastAPI app
app = FastAPI(title="Flownotic API", version="1.0.0")

# Attach the limiter to the app state and register error handler
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

from app.core.dependencies import get_current_user

# Middleware setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Route registration
app.include_router(auth.router)
app.include_router(profile.router)
app.include_router(skill_tree_router.router)
app.include_router(studio.router)
app.include_router(network.router)
app.include_router(users.router)
app.include_router(billing_router.router)
app.include_router(admin.router)
app.include_router(community_router.router)
app.include_router(jobs.router)
app.include_router(roadmaps.router)
app.include_router(logic_maps_router.router)
app.include_router(maps.router)

# --- Pydantic Schema for Chat ---
class ChatRequest(BaseModel):
    query: str

# --- ROUTES ---

@app.get("/")
def read_root():
    return {"message": "Flownotic Engine Online. Plot your path."}

# --- AI RAG CHAT ROUTE ---

@app.post("/api/chat/")
@limiter.limit("5/minute")
async def chat_with_ai(
    request: Request,
    chat_request: ChatRequest, 
    db: Session = Depends(get_db),
    current_user: user.User = Depends(get_current_user)
):
    """
    Endpoint for students to ask questions.
    Uses RAG to pull context from Jobs and Roadmap nodes.
    """
    if not chat_request.query:
        raise HTTPException(status_code=400, detail="Query cannot be empty")
        
    response_text = await rag_agent.ask(db, chat_request.query, current_user.id)
    return {"response": response_text}