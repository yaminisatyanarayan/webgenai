from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional, List


# User schemas
class UserBase(BaseModel):
    email: str
    name: str
    picture: Optional[str] = None


class UserCreate(UserBase):
    pass


class User(UserBase):
    id: str  # MongoDB ObjectId as string
    created_at: Optional[datetime] = None
    
    model_config = ConfigDict(from_attributes=True)


# Project schemas
class ProjectBase(BaseModel):
    name: str
    deployed_url: Optional[str] = None


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    deployed_url: Optional[str] = None


class Project(ProjectBase):
    id: str  # MongoDB ObjectId as string
    user_id: str  # MongoDB ObjectId as string
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


class ProjectWithVersions(Project):
    versions: List['Version'] = []


# Version schemas
class VersionBase(BaseModel):
    prompt: str
    code: str
    version_number: int
    line_count: Optional[int] = None


class VersionCreate(VersionBase):
    pass


class Version(VersionBase):
    id: str  # MongoDB ObjectId as string
    project_id: str  # MongoDB ObjectId as string
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


# Token schemas
class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    email: Optional[str] = None


# Update forward references
ProjectWithVersions.model_rebuild()