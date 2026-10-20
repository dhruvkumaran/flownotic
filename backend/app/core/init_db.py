import os
from sqlalchemy.orm import Session
from app.models.user import User
from app.core import security
from app.core.database import SessionLocal

def init_superuser():
    """ Creates the initial superadmin if none exists in the DB. """
    email = os.getenv("FIRST_SUPERUSER_EMAIL")
    password = os.getenv("FIRST_SUPERUSER_PASSWORD")

    if not email or not password:
        print("Missing FIRST_SUPERUSER_EMAIL or FIRST_SUPERUSER_PASSWORD in environment. Skipping init.")
        return

    db = SessionLocal()
    try:
        # Check if any superadmin exists
        existing_admin = db.query(User).filter(User.system_role == 'superadmin').first()
        if existing_admin:
            print(f"Superadmin already exists ({existing_admin.email}). Skipping init.")
            return

        # Double check if the email is taken by a non-admin
        existing_user = db.query(User).filter(User.email == email).first()
        if existing_user:
            print(f"Email {email} is already taken by a non-superadmin. Updating to superadmin status.")
            existing_user.system_role = "superadmin"
            existing_user.is_admin = True
            db.commit()
            return

        # Create new superadmin
        print(f"Creating initial superadmin: {email}")
        hashed_password = security.get_password_hash(password)
        new_admin = User(
            email=email,
            username="superadmin",
            full_name="System Superadmin",
            hashed_password=hashed_password,
            is_verified=True,
            is_active=True,
            is_onboarded=True,
            is_admin=True,
            system_role="superadmin",
            provider="local"
        )
        db.add(new_admin)
        db.commit()
        db.refresh(new_admin)
        print("Initial superadmin created successfully.")
        
    except Exception as e:
        print(f"Error initializing superadmin: {e}")
        db.rollback()
    finally:
        db.close()
