import os
from sqlalchemy import create_engine, text
from sqlalchemy.orm import declarative_base, sessionmaker
from dotenv import load_dotenv

load_dotenv()

# Get database URL from environment variable or use the hardcoded default
SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://flownotic_admin:%40dhr890@localhost:5432/flownotic_db")

engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def run_migrations():
    """Safely add new columns to existing tables without Alembic."""
    migrations = [
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS stats JSONB DEFAULT '{}'",
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS preferences JSONB DEFAULT '{}'",
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ",
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS active_skill_tree_id INTEGER",
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS active_roadmap_id INTEGER",
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS active_project_id INTEGER",
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS active_timeline_id INTEGER",
        "ALTER TABLE tree_nodes ADD COLUMN IF NOT EXISTS progress_notes TEXT",
        "ALTER TABLE tree_nodes ADD COLUMN IF NOT EXISTS icon TEXT",
        "ALTER TABLE skill_trees ADD COLUMN IF NOT EXISTS engine_mode TEXT DEFAULT 'skill-tree'",
        "ALTER TABLE tree_nodes ADD COLUMN IF NOT EXISTS due_date TIMESTAMPTZ",
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS is_onboarded BOOLEAN DEFAULT FALSE",
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT FALSE",
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS active_role TEXT DEFAULT 'undergrad_general'",
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT",
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS plan_tier TEXT DEFAULT 'free'",
        "ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS current_term_end TIMESTAMPTZ",
        "ALTER TABLE skill_trees ADD COLUMN IF NOT EXISTS workspace_id INTEGER REFERENCES workspaces(id) ON DELETE CASCADE",
        "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS link TEXT",
        "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS location TEXT",
        "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS salary TEXT",
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS system_role TEXT DEFAULT 'standard'",
        "ALTER TABLE tree_nodes ADD COLUMN IF NOT EXISTS shape TEXT DEFAULT 'Rectangle'",
        "ALTER TABLE tree_nodes ADD COLUMN IF NOT EXISTS color TEXT",
        "ALTER TABLE tree_nodes ADD COLUMN IF NOT EXISTS max_connections INTEGER DEFAULT 1",
        "ALTER TABLE skill_trees ADD COLUMN IF NOT EXISTS editor_mode TEXT DEFAULT 'basic'",
        "ALTER TABLE tree_nodes ADD COLUMN IF NOT EXISTS is_deadline BOOLEAN DEFAULT FALSE",
        "ALTER TABLE tree_nodes ADD COLUMN IF NOT EXISTS is_critical BOOLEAN DEFAULT FALSE",
    ]
    with engine.connect() as conn:
        for sql in migrations:
            try:
                conn.execute(text(sql))
            except Exception:
                pass  # column already exists or table doesn't exist yet
        conn.commit()
    
    # Ensure new tables (UserNote, FocusSession, Guild, ChatMessage) are created
    # We import the models here so they register themselves with Base.metadata
    import app.models
    Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()