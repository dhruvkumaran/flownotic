from pydantic import BaseModel, ConfigDict
from typing import Optional, List, Dict, Any

# ==========================================
# NODE SCHEMAS (For the Roadmap Skill Tree)
# ==========================================

class NodeBase(BaseModel):
    """Shared properties for a Roadmap Node."""
    label: str
    status: Optional[str] = "locked"
    position_x: Optional[float] = 0.0
    position_y: Optional[float] = 0.0

class NodeCreate(NodeBase):
    """Data required to create a new Node (ID comes from React Flow frontend)."""
    id: str

class NodeResponse(NodeBase):
    """Data returned to the frontend when fetching a Node."""
    id: str
    
    # Pydantic V2 standard to allow reading from SQLAlchemy models
    model_config = ConfigDict(from_attributes=True)


# ==========================================
# SKILL TREE ENGINE SCHEMAS
# ==========================================

class TreeNodeSchema(BaseModel):
    id: str
    type: str
    label: str
    description: Optional[str] = None
    estimated_hours: float = 0.0
    resource_links: List[Dict[str, str]] = []
    position_x: float
    position_y: float
    status: str = "todo"
    due_date: Optional[str] = None # ISO format str or None
    progress_notes: Optional[str] = None
    icon: Optional[str] = None
    shape: Optional[str] = "Rectangle"
    color: Optional[str] = None
    max_connections: Optional[int] = 1
    is_deadline: Optional[bool] = False
    is_critical: Optional[bool] = False
    
    model_config = ConfigDict(from_attributes=True)

class TreeEdgeSchema(BaseModel):
    id: str
    source: str
    target: str
    
    model_config = ConfigDict(from_attributes=True)

class SkillTreeBase(BaseModel):
    title: str
    description: Optional[str] = None
    is_public: bool = False
    engine_mode: Optional[str] = "skill-tree"
    editor_mode: Optional[str] = "basic"

class SkillTreeCreate(SkillTreeBase):
    nodes: List[TreeNodeSchema]
    edges: List[TreeEdgeSchema]

class SkillTreeUpdate(SkillTreeBase):
    # Override the base default of "basic" with None.
    # A regular PUT (auto-save) never carries editor_mode — it should NOT
    # overwrite whatever mode the DB already holds. Setting the default to
    # None means the backend's  `if tree_in.editor_mode:` guard will skip the
    # write, preventing a stale auto-save from reverting a Zen migration.
    editor_mode: Optional[str] = None
    nodes: List[TreeNodeSchema]
    edges: List[TreeEdgeSchema]

class SkillTreeResponse(SkillTreeBase):
    id: int
    user_id: int
    owner_name: Optional[str] = None
    nodes: List[TreeNodeSchema]
    edges: List[TreeEdgeSchema]
    
    model_config = ConfigDict(from_attributes=True)


# ==========================================
# WORKSPACE SCHEMAS
# ==========================================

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
    
    model_config = ConfigDict(from_attributes=True)

class CommunityResponse(BaseModel):
    id: int
    owner_id: int
    name: str
    slug: str
    verification_status: str
    
    model_config = ConfigDict(from_attributes=True)

class CommunityRegister(BaseModel):
    email: str
    password: str
    full_name: str
    community_name: str

# ==========================================
# AUTH / USER SCHEMAS
# ==========================================

class UserBase(BaseModel):
    email: str
    username: Optional[str] = None
    full_name: Optional[str] = None
    active_role: Optional[str] = "undergrad_general"
    avatar_url: Optional[str] = None
    plan_tier: Optional[str] = "free"
    system_role: Optional[str] = "standard"

class UserCreate(BaseModel):
    email: str
    username: Optional[str] = None
    full_name: Optional[str] = None
    password: Optional[str] = None
    # system_role is NOT here to prevent privilege escalation

class UserUpdate(UserBase):
    password: Optional[str] = None
    is_verified: Optional[bool] = None

class DashboardStats(BaseModel):
    nodes_completed: int = 0
    nodes_in_progress: int = 0
    jobs_matched: int = 0
    ai_chats: int = 0
    selected_domain: int = 0

class UserResponse(UserBase):
    id: int
    is_active: bool
    is_verified: bool
    is_onboarded: bool = False
    provider: str
    stats: Optional[DashboardStats] = None
    active_skill_tree_id: Optional[int] = None
    active_roadmap_id: Optional[int] = None
    active_project_id: Optional[int] = None
    active_timeline_id: Optional[int] = None
    workspaces: List[WorkspaceResponse] = []
    joined_communities: List[CommunityResponse] = []
    show_ads: Optional[bool] = True

    
    model_config = ConfigDict(from_attributes=True)

class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

class UserLogin(BaseModel):
    email: str
    password: str

class OTPVerify(BaseModel):
    email: str
    otp_code: str


# ==========================================
# JOB SCHEMAS (For the CSE Job Scraper)
# ==========================================

class JobBase(BaseModel):
    """Shared properties for a Job listing."""
    title: str
    company: str
    description: Optional[str] = None
    link: Optional[str] = None

class JobCreate(JobBase):
    """Data required to create a new Job (used internally by the scraper)."""
    pass

class JobResponse(JobBase):
    """Data returned to the frontend when fetching Jobs."""
    id: int
    
    # Pydantic V2 standard to allow reading from SQLAlchemy models
    model_config = ConfigDict(from_attributes=True)

class AuditLogResponse(BaseModel):
    id: int
    user_id: Optional[int] = None
    action: str
    details: Optional[Dict[str, Any]] = None
    ip_address: Optional[str] = None
    timestamp: Optional[Any] = None

    model_config = ConfigDict(from_attributes=True)

# ==========================================
# ROADMAP SCHEMAS
# ==========================================

class RoadmapBase(BaseModel):
    title: str
    content: Optional[str] = None

class RoadmapCreate(RoadmapBase):
    pass

class Roadmap(RoadmapBase):
    id: int
    
    model_config = ConfigDict(from_attributes=True)


# ==========================================
# LOGIC MAP SCHEMAS (MindMap / BusinessFlow / OrgChart)
# ==========================================

class LogicMapNodeSchema(BaseModel):
    id: str
    type: str
    label: str
    description: Optional[str] = None
    icon: Optional[str] = None
    position_x: float = 0.0
    position_y: float = 0.0
    meta: Optional[Dict[str, Any]] = {}

    model_config = ConfigDict(from_attributes=True)

class LogicMapEdgeSchema(BaseModel):
    id: str
    source: str
    target: str
    label: Optional[str] = None
    edge_type: Optional[str] = "default"

    model_config = ConfigDict(from_attributes=True)

class LogicMapBase(BaseModel):
    title: str
    description: Optional[str] = None
    is_public: bool = False
    # 'mindmap' | 'businessflow' | 'orgchart'
    map_type: str = "mindmap"
    layout_config: Optional[Dict[str, Any]] = None

class LogicMapCreate(LogicMapBase):
    nodes: List[LogicMapNodeSchema] = []
    edges: List[LogicMapEdgeSchema] = []

class LogicMapUpdate(LogicMapBase):
    nodes: List[LogicMapNodeSchema] = []
    edges: List[LogicMapEdgeSchema] = []

class LogicMapResponse(LogicMapBase):
    id: int
    user_id: int
    owner_name: Optional[str] = None
    nodes: List[LogicMapNodeSchema] = []
    edges: List[LogicMapEdgeSchema] = []

    model_config = ConfigDict(from_attributes=True)