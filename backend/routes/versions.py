from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
from bson import ObjectId
from datetime import datetime
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from database import get_projects_collection, get_versions_collection
from schemas import Version as VersionSchema, VersionCreate
from dependencies import get_current_user

router = APIRouter()


@router.get("/{project_id}/versions", response_model=List[VersionSchema])
async def get_project_versions(
    project_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get all versions for a project"""
    projects_collection = get_projects_collection()
    versions_collection = get_versions_collection()
    
    # Validate ObjectId
    try:
        project_oid = ObjectId(project_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid project ID")
    
    # Check if project exists and belongs to user
    project = await projects_collection.find_one({
        "_id": project_oid,
        "user_id": str(current_user["_id"])
    })
    
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    versions = await versions_collection.find(
        {"project_id": project_id}
    ).sort("version_number", -1).to_list(None)
    
    return [
        VersionSchema(
            id=str(v["_id"]),
            project_id=v["project_id"],
            prompt=v["prompt"],
            code=v["code"],
            version_number=v["version_number"],
            line_count=v.get("line_count"),
            created_at=v["created_at"]
        ) for v in versions
    ]


@router.post("/{project_id}/versions", response_model=VersionSchema)
async def create_version(
    project_id: str,
    version: VersionCreate,
    current_user: dict = Depends(get_current_user)
):
    """Create a new version for a project"""
    projects_collection = get_projects_collection()
    versions_collection = get_versions_collection()
    
    # Validate ObjectId
    try:
        project_oid = ObjectId(project_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid project ID")
    
    # Check if project exists and belongs to user
    project = await projects_collection.find_one({
        "_id": project_oid,
        "user_id": str(current_user["_id"])
    })
    
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Calculate line count if not provided
    line_count = version.line_count
    if line_count is None:
        line_count = len(version.code.split('\n'))
    
    version_doc = {
        "project_id": project_id,
        "prompt": version.prompt,
        "code": version.code,
        "version_number": version.version_number,
        "line_count": line_count,
        "created_at": datetime.utcnow()
    }
    
    result = await versions_collection.insert_one(version_doc)
    created_version = await versions_collection.find_one({"_id": result.inserted_id})
    
    # Update project's updated_at timestamp
    await projects_collection.update_one(
        {"_id": project_oid},
        {"$set": {"updated_at": datetime.utcnow()}}
    )
    
    return VersionSchema(
        id=str(created_version["_id"]),
        project_id=created_version["project_id"],
        prompt=created_version["prompt"],
        code=created_version["code"],
        version_number=created_version["version_number"],
        line_count=created_version.get("line_count"),
        created_at=created_version["created_at"]
    )


@router.get("/{project_id}/versions/{version_id}", response_model=VersionSchema)
async def get_version(
    project_id: str,
    version_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get a single version"""
    projects_collection = get_projects_collection()
    versions_collection = get_versions_collection()
    
    # Validate ObjectIds
    try:
        project_oid = ObjectId(project_id)
        version_oid = ObjectId(version_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid ID")
    
    # Check if project exists and belongs to user
    project = await projects_collection.find_one({
        "_id": project_oid,
        "user_id": str(current_user["_id"])
    })
    
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    version = await versions_collection.find_one({
        "_id": version_oid,
        "project_id": project_id
    })
    
    if not version:
        raise HTTPException(status_code=404, detail="Version not found")
    
    return VersionSchema(
        id=str(version["_id"]),
        project_id=version["project_id"],
        prompt=version["prompt"],
        code=version["code"],
        version_number=version["version_number"],
        line_count=version.get("line_count"),
        created_at=version["created_at"]
    )