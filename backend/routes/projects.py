from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
from bson import ObjectId
from datetime import datetime
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from database import get_projects_collection, get_versions_collection
from schemas import Project as ProjectSchema, ProjectCreate, ProjectUpdate, ProjectWithVersions
from dependencies import get_current_user

router = APIRouter()


@router.get("/", response_model=List[ProjectSchema])
async def get_projects(
    current_user: dict = Depends(get_current_user)
):
    """Get all projects for the current user"""
    projects_collection = get_projects_collection()
    projects = await projects_collection.find(
        {"user_id": str(current_user["_id"])}
    ).sort("updated_at", -1).to_list(None)
    
    # Convert MongoDB documents to response models
    return [
        ProjectSchema(
            id=str(p["_id"]),
            user_id=p["user_id"],
            name=p["name"],
            created_at=p["created_at"],
            updated_at=p["updated_at"],
            deployed_url=p.get("deployed_url")
        ) for p in projects
    ]


@router.post("/", response_model=ProjectSchema)
async def create_project(
    project: ProjectCreate,
    current_user: dict = Depends(get_current_user)
):
    """Create a new project"""
    projects_collection = get_projects_collection()
    
    project_doc = {
        "name": project.name,
        "user_id": str(current_user["_id"]),
        "deployed_url": project.deployed_url,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    
    result = await projects_collection.insert_one(project_doc)
    created_project = await projects_collection.find_one({"_id": result.inserted_id})
    
    return ProjectSchema(
        id=str(created_project["_id"]),
        user_id=created_project["user_id"],
        name=created_project["name"],
        created_at=created_project["created_at"],
        updated_at=created_project["updated_at"],
        deployed_url=created_project.get("deployed_url")
    )


@router.get("/{project_id}", response_model=ProjectWithVersions)
async def get_project(
    project_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get a single project with its versions"""
    projects_collection = get_projects_collection()
    versions_collection = get_versions_collection()
    
    # Validate ObjectId
    try:
        project_oid = ObjectId(project_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid project ID")
    
    project = await projects_collection.find_one({
        "_id": project_oid,
        "user_id": str(current_user["_id"])
    })
    
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Get versions for this project
    versions = await versions_collection.find(
        {"project_id": project_id}
    ).sort("version_number", -1).to_list(None)
    
    return ProjectWithVersions(
        id=str(project["_id"]),
        user_id=project["user_id"],
        name=project["name"],
        created_at=project["created_at"],
        updated_at=project["updated_at"],
        deployed_url=project.get("deployed_url"),
        versions=[
            {
                "id": str(v["_id"]),
                "project_id": v["project_id"],
                "prompt": v["prompt"],
                "code": v["code"],
                "version_number": v["version_number"],
                "line_count": v.get("line_count"),
                "created_at": v["created_at"]
            } for v in versions
        ]
    )


@router.put("/{project_id}", response_model=ProjectSchema)
async def update_project(
    project_id: str,
    project_update: ProjectUpdate,
    current_user: dict = Depends(get_current_user)
):
    """Update a project"""
    projects_collection = get_projects_collection()
    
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
    
    # Build update document
    update_doc = {"updated_at": datetime.utcnow()}
    if project_update.name is not None:
        update_doc["name"] = project_update.name
    if project_update.deployed_url is not None:
        update_doc["deployed_url"] = project_update.deployed_url
    
    # Update project
    await projects_collection.update_one(
        {"_id": project_oid},
        {"$set": update_doc}
    )
    
    # Get updated project
    updated_project = await projects_collection.find_one({"_id": project_oid})
    
    return ProjectSchema(
        id=str(updated_project["_id"]),
        user_id=updated_project["user_id"],
        name=updated_project["name"],
        created_at=updated_project["created_at"],
        updated_at=updated_project["updated_at"],
        deployed_url=updated_project.get("deployed_url")
    )


@router.delete("/{project_id}")
async def delete_project(
    project_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Delete a project"""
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
    
    # Delete all versions of this project
    await versions_collection.delete_many({"project_id": project_id})
    
    # Delete the project
    await projects_collection.delete_one({"_id": project_oid})
    return {"message": "Project deleted successfully"}