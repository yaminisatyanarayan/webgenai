from pydantic import BaseModel, Field, EmailStr, ConfigDict, field_validator
from pydantic.functional_validators import BeforeValidator
from typing import Optional, List, Annotated
from datetime import datetime
from bson import ObjectId


def validate_object_id(v: any) -> ObjectId:
    if isinstance(v, ObjectId):
        return v
    if isinstance(v, str) and ObjectId.is_valid(v):
        return ObjectId(v)
    raise ValueError("Invalid ObjectId")

PyObjectId = Annotated[ObjectId, BeforeValidator(validate_object_id), Field(alias="_id")]


# MongoDB document models  
class UserModel(BaseModel):
    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        json_encoders={ObjectId: str}
    )
    
    id: Optional[Annotated[ObjectId, BeforeValidator(validate_object_id)]] = Field(alias="_id", default=None)
    email: EmailStr
    name: str
    picture: Optional[str] = None
    hashed_password: Optional[str] = None  # nullable for Google OAuth users
    auth_provider: str = "email"  # "email" or "google"
    created_at: datetime = Field(default_factory=datetime.utcnow)


class ProjectModel(BaseModel):
    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        json_encoders={ObjectId: str}
    )
    
    id: Optional[Annotated[ObjectId, BeforeValidator(validate_object_id)]] = Field(alias="_id", default=None)
    user_id: str  # String reference to user's ObjectId
    name: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    deployed_url: Optional[str] = None


class VersionModel(BaseModel):
    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        json_encoders={ObjectId: str}
    )
    
    id: Optional[Annotated[ObjectId, BeforeValidator(validate_object_id)]] = Field(alias="_id", default=None)
    project_id: str  # String reference to project's ObjectId
    prompt: str
    code: str
    version_number: int
    line_count: Optional[int] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)


# Helper functions for document conversions
def user_to_dict(user: UserModel) -> dict:
    """Convert UserModel to dict for MongoDB"""
    return {
        "email": user.email,
        "name": user.name,
        "picture": user.picture,
        "hashed_password": user.hashed_password,
        "auth_provider": user.auth_provider,
        "created_at": user.created_at
    }


def project_to_dict(project: ProjectModel) -> dict:
    """Convert ProjectModel to dict for MongoDB"""
    return {
        "user_id": project.user_id,
        "name": project.name,
        "created_at": project.created_at,
        "updated_at": project.updated_at,
        "deployed_url": project.deployed_url
    }


def version_to_dict(version: VersionModel) -> dict:
    """Convert VersionModel to dict for MongoDB"""
    return {
        "project_id": version.project_id,
        "prompt": version.prompt,
        "code": version.code,
        "version_number": version.version_number,
        "line_count": version.line_count,
        "created_at": version.created_at
    }