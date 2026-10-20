from fastapi import APIRouter, Depends, HTTPException, status, Request
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session
from datetime import datetime, timedelta, timezone
import os
import httpx
from typing import Optional
from pydantic import BaseModel

from app.core.database import get_db
from app.core import security
from app.models.user import User
from app.models.community import Community
from app import schemas
from app.services.email_service import generate_otp, send_otp_email
from app.core.dependencies import get_current_user
from app.core.limiter import limiter

router = APIRouter(prefix="/api/auth", tags=["auth"])

# ── Schemas for OAuth payloads ────────────────────────────────────────────

class GoogleTokenPayload(BaseModel):
    access_token: str  # access token returned by @react-oauth/google

class RefreshTokenRequest(BaseModel):
    refresh_token: str


# ── LOCAL AUTH ────────────────────────────────────────────────────────────────

@router.get("/me", response_model=schemas.UserResponse)
async def get_current_user_profile(current_user: User = Depends(get_current_user)):
    """Returns the profile of the currently authenticated user."""
    return current_user


@router.post("/register", response_model=schemas.UserResponse)
@limiter.limit("3/hour") # Anti-spam registration
async def register(request: Request, user_in: schemas.UserCreate, db: Session = Depends(get_db)):
    """Registers a new user and sends an OTP email."""
    db_user = db.query(User).filter(User.email == user_in.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed_password = security.get_password_hash(user_in.password) if user_in.password else None
    otp_code = generate_otp()
    otp_expires = datetime.now(timezone.utc) + timedelta(minutes=5)

    new_user = User(
        email=user_in.email,
        username=user_in.username,
        full_name=user_in.full_name,
        hashed_password=hashed_password,
        otp_code=otp_code,
        otp_expires_at=otp_expires,
        is_verified=False,
        provider="local"
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    email_success = await send_otp_email(new_user.email, otp_code)
    if not email_success:
        db.delete(new_user)
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to send verification email. Please try again later or contact support."
        )
    return new_user


@router.post("/register-community", response_model=schemas.UserResponse)
async def register_community(payload: schemas.CommunityRegister, db: Session = Depends(get_db)):
    """Registers a new Community Owner and their Organization."""
    # 1. Check if email exists
    db_user = db.query(User).filter(User.email == payload.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    # 2. Check if community slug exists
    slug = payload.community_name.lower().replace(" ", "-")
    existing_comm = db.query(Community).filter(Community.slug == slug).first()
    if existing_comm:
        # Append random number if slug exists
        import random
        slug = f"{slug}-{random.randint(100, 999)}"

    # 3. Create the User (Community Owner)
    hashed_password = security.get_password_hash(payload.password)
    new_user = User(
        email=payload.email,
        full_name=payload.full_name,
        hashed_password=hashed_password,
        is_verified=True, # Auto-verified for B2B for now, or could use OTP
        is_active=True,
        system_role="community_owner",
        provider="local"
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # 4. Create the Community
    new_community = Community(
        owner_id=new_user.id,
        name=payload.community_name,
        slug=slug,
        verification_status="pending"
    )
    db.add(new_community)
    db.commit()

    return new_user


@router.post("/verify-otp")
@limiter.limit("5/minute")
async def verify_otp(request: Request, payload: schemas.OTPVerify, db: Session = Depends(get_db)):
    """Verifies the OTP code for a user."""
    db_user = db.query(User).filter(User.email == payload.email).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")

    if db_user.is_verified:
        return {"message": "User already verified"}

    if not db_user.otp_code or not db_user.otp_expires_at:
        raise HTTPException(status_code=400, detail="OTP not requested")

    if datetime.now(timezone.utc) > db_user.otp_expires_at:
        raise HTTPException(status_code=400, detail="OTP expired. Please register again.")

    if db_user.otp_code != payload.otp_code:
        raise HTTPException(status_code=400, detail="Invalid OTP code.")

    db_user.is_verified = True
    db_user.otp_code = None
    db_user.otp_expires_at = None
    db_user.is_active = True
    db.commit()

    access_token = security.create_access_token(data={"sub": db_user.email})
    refresh_token = security.create_refresh_token(data={"sub": db_user.email})
    return {
        "message": "Email verified successfully",
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer"
    }


@router.post("/login", response_model=schemas.Token)
@limiter.limit("10/minute")
async def login(request: Request, user_in: schemas.UserLogin, db: Session = Depends(get_db)):
    """Authenticates a user and returns a JWT token."""
    db_user = db.query(User).filter(User.email == user_in.email).first()
    if not db_user or not db_user.hashed_password:
        raise HTTPException(status_code=400, detail="Incorrect email or password")

    if not security.verify_password(user_in.password, db_user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect email or password")

    if not db_user.is_verified:
        raise HTTPException(status_code=401, detail="Email not verified. Please check your inbox.")

    access_token = security.create_access_token(data={"sub": db_user.email})
    refresh_token = security.create_refresh_token(data={"sub": db_user.email})
    return {"access_token": access_token, "refresh_token": refresh_token, "token_type": "bearer"}


# ── GOOGLE OAUTH ──────────────────────────────────────────────────────────────

@router.post("/google")
async def google_login(payload: GoogleTokenPayload, db: Session = Depends(get_db)):
    """
    Receives an access_token from @react-oauth/google popup,
    fetches user info from Google's userinfo endpoint, and
    issues a Flownotic JWT.
    """
    async with httpx.AsyncClient() as client:
        userinfo_response = await client.get(
            "https://www.googleapis.com/oauth2/v3/userinfo",
            headers={"Authorization": f"Bearer {payload.access_token}"}
        )
        if userinfo_response.status_code != 200:
            raise HTTPException(status_code=400, detail="Failed to retrieve Google user info.")

        google_user = userinfo_response.json()

    email = google_user.get("email")
    if not email:
        raise HTTPException(status_code=400, detail="Google account has no email address.")

    db_user = db.query(User).filter(User.email == email).first()
    if not db_user:
        # Create new user from Google profile
        db_user = User(
            email=email,
            username=google_user.get("email", "").split("@")[0],
            full_name=google_user.get("name", ""),
            is_active=True,
            is_verified=True,
            provider="google",
            provider_id=google_user.get("sub", "")
        )
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
    else:
        # Merge: if user existed with local auth, link Google
        if db_user.provider == "local":
            db_user.is_verified = True
        db.commit()

    access_token = security.create_access_token(data={"sub": db_user.email})
    refresh_token = security.create_refresh_token(data={"sub": db_user.email})
    return {"access_token": access_token, "refresh_token": refresh_token, "token_type": "bearer"}


# ── GITHUB OAUTH ──────────────────────────────────────────────────────────────

@router.get("/github/callback")
async def github_callback(
    code: Optional[str] = None,
    error: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """
    GitHub OAuth2 callback.
    GitHub redirects here with ?code=... after the user authorizes.
    If the user cancels, it redirects with ?error=access_denied
    We exchange the code for a token, fetch profile, and redirect to frontend
    with our JWT as a query param.
    """
    client_id = os.getenv("GITHUB_CLIENT_ID")
    client_secret = os.getenv("GITHUB_CLIENT_SECRET")
    frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173")

    if error or not code:
        return RedirectResponse(url=f"{frontend_url}/auth?error=github_failed")

    async with httpx.AsyncClient() as client:
        # 1. Exchange code for GitHub access token
        token_response = await client.post(
            "https://github.com/login/oauth/access_token",
            params={"client_id": client_id, "client_secret": client_secret, "code": code},
            headers={"Accept": "application/json"}
        )
        token_data = token_response.json()
        gh_access_token = token_data.get("access_token")
        if not gh_access_token:
            return RedirectResponse(url=f"{frontend_url}/auth?error=github_failed")

        # 2. Fetch GitHub user profile
        user_response = await client.get(
            "https://api.github.com/user",
            headers={"Authorization": f"token {gh_access_token}"}
        )
        gh_user = user_response.json()

        # 3. Fetch primary email
        email_response = await client.get(
            "https://api.github.com/user/emails",
            headers={"Authorization": f"token {gh_access_token}"}
        )
        gh_emails = email_response.json()
        if not isinstance(gh_emails, list) or len(gh_emails) == 0:
            return RedirectResponse(url=f"{frontend_url}/auth?error=github_no_email")
        primary_email = next((e["email"] for e in gh_emails if e.get("primary") and e.get("verified")), None)
        if not primary_email:
            primary_email = gh_emails[0]["email"]

        # 4. Upsert user
        db_user = db.query(User).filter(User.email == primary_email).first()
        if not db_user:
            db_user = User(
                email=primary_email,
                username=gh_user.get("login"),
                full_name=gh_user.get("name", ""),
                is_active=True,
                is_verified=True,
                provider="github",
                provider_id=str(gh_user.get("id"))
            )
            db.add(db_user)
            db.commit()
            db.refresh(db_user)
        else:
            db_user.is_verified = True
            db.commit()

    access_token = security.create_access_token(data={"sub": db_user.email})
    refresh_token = security.create_refresh_token(data={"sub": db_user.email})
    # Redirect back to frontend with jwt tokens
    return RedirectResponse(url=f"{frontend_url}/auth/callback?token={access_token}&refresh_token={refresh_token}")


# ── LINKEDIN OAUTH ────────────────────────────────────────────────────────────

@router.get("/linkedin/callback")
async def linkedin_callback(
    code: Optional[str] = None,
    error: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """
    LinkedIn OAuth2 callback (OpenID Connect flow).
    LinkedIn redirects here with ?code=... after authorization.
    If the user cancels, it redirects with ?error=user_cancelled_login
    We exchange the code for tokens, fetch profile via userinfo, and redirect
    to frontend with our JWT token.
    """
    client_id = os.getenv("LINKEDIN_CLIENT_ID")
    client_secret = os.getenv("LINKEDIN_CLIENT_SECRET")
    frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173")
    redirect_uri = f"http://localhost:8001/api/auth/linkedin/callback"

    if error or not code:
        return RedirectResponse(url=f"{frontend_url}/auth?error=linkedin_failed")

    async with httpx.AsyncClient() as client:
        # 1. Exchange authorization code for access token
        token_response = await client.post(
            "https://www.linkedin.com/oauth/v2/accessToken",
            data={
                "grant_type": "authorization_code",
                "code": code,
                "redirect_uri": redirect_uri,
                "client_id": client_id,
                "client_secret": client_secret,
            },
            headers={"Content-Type": "application/x-www-form-urlencoded"}
        )
        token_data = token_response.json()
        li_access_token = token_data.get("access_token")
        if not li_access_token:
            return RedirectResponse(url=f"{frontend_url}/auth?error=linkedin_failed")

        # 2. Fetch user profile via OpenID userinfo endpoint
        userinfo_response = await client.get(
            "https://api.linkedin.com/v2/userinfo",
            headers={"Authorization": f"Bearer {li_access_token}"}
        )
        li_user = userinfo_response.json()

    email = li_user.get("email")
    if not email:
        return RedirectResponse(url=f"{frontend_url}/auth?error=linkedin_no_email")

    full_name = li_user.get("name", "")
    li_sub = li_user.get("sub", "")

    # 3. Upsert user
    db_user = db.query(User).filter(User.email == email).first()
    if not db_user:
        db_user = User(
            email=email,
            username=email.split("@")[0],
            full_name=full_name,
            is_active=True,
            is_verified=True,
            provider="linkedin",
            provider_id=li_sub
        )
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
    else:
        db_user.is_verified = True
        db.commit()

    access_token = security.create_access_token(data={"sub": db_user.email})
    refresh_token = security.create_refresh_token(data={"sub": db_user.email})
    return RedirectResponse(url=f"{frontend_url}/auth/callback?token={access_token}&refresh_token={refresh_token}")

@router.post("/refresh", response_model=schemas.Token)
async def refresh_token(payload: RefreshTokenRequest, db: Session = Depends(get_db)):
    """Exchanges a refresh token for a new access token and refresh token."""
    decoded = security.decode_token(payload.refresh_token)
    if not decoded or decoded.get("type") != "refresh":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    email = decoded.get("sub")
    if not email:
        raise HTTPException(status_code=401, detail="Invalid token payload")
        
    db_user = db.query(User).filter(User.email == email).first()
    if not db_user:
        raise HTTPException(status_code=401, detail="User not found")
        
    access_token = security.create_access_token(data={"sub": db_user.email})
    new_refresh_token = security.create_refresh_token(data={"sub": db_user.email})
    
    return {
        "access_token": access_token,
        "refresh_token": new_refresh_token,
        "token_type": "bearer"
    }
