from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum

class Role(str, Enum):
    admin = "Admin"
    member = "Member"

class TaskStatus(str, Enum):
    pending = "Pending"
    in_progress = "In Progress"
    completed = "Completed"

class TaskPriority(str, Enum):
    high = "High"
    medium = "Medium"
    low = "Low"

# Auth schemas
class SignupRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: Role = Role.member

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: str
    name: str
    email: str
    role: str

class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut

# Project schemas
class ProjectCreate(BaseModel):
    name: str
    description: Optional[str] = ""
    members: Optional[List[str]] = []

class MembersUpdate(BaseModel):
    members: List[str]

class ProjectOut(BaseModel):
    id: str
    name: str
    description: Optional[str]
    createdBy: str
    createdByName: Optional[str]
    members: List[dict]
    createdAt: Optional[datetime]

# Task schemas
class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = ""
    projectId: str
    assignedTo: Optional[str] = None
    status: TaskStatus = TaskStatus.pending
    dueDate: Optional[datetime] = None
    priority: TaskPriority = TaskPriority.medium

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    assignedTo: Optional[str] = None
    status: Optional[TaskStatus] = None
    dueDate: Optional[datetime] = None
    priority: Optional[TaskPriority] = None

class TaskOut(BaseModel):
    id: str
    title: str
    description: Optional[str]
    projectId: str
    projectName: Optional[str]
    assignedTo: Optional[str]
    assignedToName: Optional[str]
    status: str
    priority: str = "Medium"
    health: str = "On Track"
    dueDate: Optional[datetime]
    createdAt: Optional[datetime]
    isOverdue: bool = False

# Activity schema
class ActivityOut(BaseModel):
    id: str
    message: str
    userId: Optional[str]
    userName: Optional[str]
    projectId: Optional[str]
    createdAt: datetime

# Dashboard schema
class DashboardStats(BaseModel):
    total: int
    completed: int
    pending: int
    overdue: int
    dueSoon: int
