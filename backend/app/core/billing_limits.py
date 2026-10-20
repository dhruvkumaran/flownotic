from fastapi import HTTPException
from sqlalchemy.orm import Session
from app.models.user import User

# Define the entity limits mapped to each plan tier
TIER_LIMITS = {
    "free": {
        "skill_trees": 3,
        "roadmaps": 5,
        "projects": 2,
        "timelines": 2
    },
    "basic": {
        "skill_trees": 5,
        "roadmaps": 8,
        "projects": 4,
        "timelines": 4
    },
    "premium": {
        "skill_trees": float('inf'),
        "roadmaps": float('inf'),
        "projects": float('inf'),
        "timelines": float('inf')
    }
}

def check_tier_limit(db: Session, user: User, entity_type: str, current_count: int):
    """
    Validates if the user can create another entity of `entity_type` based on their `plan_tier`.
    Raises HTTPException (403) if limits are exceeded.
    """
    tier = user.plan_tier or "free"
    
    # Fallback to free if an invalid tier somehow exists
    if tier not in TIER_LIMITS:
        tier = "free"
        
    limits = TIER_LIMITS[tier]
    
    if entity_type not in limits:
        return # If it's an unrecognized entity, we don't block
        
    max_allowed = limits[entity_type]
    
    if current_count >= max_allowed:
        tier_name = tier.capitalize()
        raise HTTPException(
            status_code=403,
            detail=f"{tier_name} tier limit reached for {entity_type.replace('_', ' ')}. Please upgrade to a higher tier."
        )
