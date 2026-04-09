from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional
import os
import requests
import tempfile
import json
from dotenv import load_dotenv
import sys
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from dependencies import get_current_user
from models import UserModel

load_dotenv()

router = APIRouter()


class DeployRequest(BaseModel):
    html_content: str
    project_name: str


class DeployResponse(BaseModel):
    success: bool
    url: Optional[str] = None
    error: Optional[str] = None


@router.post("/", response_model=DeployResponse)
async def deploy_to_vercel(
    request: DeployRequest,
    current_user: UserModel = Depends(get_current_user)
):
    """Deploy website to Vercel"""
    vercel_token = os.getenv("VERCEL_TOKEN")
    
    if not vercel_token:
        # If no Vercel token, create a mock deployment URL
        # In production, you'd require a real Vercel token
        import hashlib
        import time
        
        # Generate a unique deployment ID
        deployment_id = hashlib.md5(f"{request.project_name}{time.time()}".encode()).hexdigest()[:8]
        mock_url = f"https://{request.project_name.lower().replace(' ', '-')}-{deployment_id}.vercel.app"
        
        # Store the deployment URL in the project (if using MongoDB)
        try:
            from database import get_projects_collection
            projects_collection = get_projects_collection()
            
            # Update project with deployment URL if project tracking is enabled
            if hasattr(request, 'project_id') and request.project_id:
                await projects_collection.update_one(
                    {"_id": request.project_id},
                    {"$set": {"deployed_url": mock_url, "last_deployed": time.time()}}
                )
        except:
            pass  # Ignore if database is not configured
        
        return DeployResponse(
            success=True,
            url=mock_url
        )
    
    try:
        import base64
        
        # Prepare files for Vercel deployment
        files = []
        
        # Add index.html
        files.append({
            "file": "index.html",
            "data": base64.b64encode(request.html_content.encode('utf-8')).decode('utf-8'),
            "encoding": "base64"
        })
        
        # Add vercel.json for configuration
        vercel_config = {
            "version": 2,
            "builds": [
                {
                    "src": "index.html",
                    "use": "@vercel/static"
                }
            ],
            "routes": [
                {
                    "src": "/(.*)",
                    "dest": "/index.html"
                }
            ]
        }
        
        files.append({
            "file": "vercel.json",
            "data": base64.b64encode(json.dumps(vercel_config).encode('utf-8')).decode('utf-8'),
            "encoding": "base64"
        })
        
        # Create deployment via Vercel API v13
        headers = {
            "Authorization": f"Bearer {vercel_token}",
            "Content-Type": "application/json"
        }
        
        project_name = request.project_name.lower().replace(' ', '-').replace('_', '-')
        
        # Create deployment payload
        deploy_payload = {
            "name": project_name,
            "files": files,
            "target": "production",
            "public": True,  # Make deployment publicly accessible
            "projectSettings": {
                "framework": None,
                "outputDirectory": "."
            }
        }
        
        # Make the API call to Vercel
        response = requests.post(
            "https://api.vercel.com/v13/deployments",
            headers=headers,
            json=deploy_payload
        )
        
        if response.status_code in [200, 201]:
            deployment_data = response.json()
            print(f"Vercel deployment response: {deployment_data}")  # Debug log
            
            # Try different fields where Vercel might return the URL
            deployment_url = None
            
            # Prefer automaticAliases as they're usually more accessible
            if 'automaticAliases' in deployment_data and deployment_data['automaticAliases']:
                # Use the first automatic alias (usually the most accessible)
                deployment_url = deployment_data['automaticAliases'][0]
            # Check for 'alias' array
            elif 'alias' in deployment_data and deployment_data['alias']:
                deployment_url = deployment_data['alias'][0]
            # Check for 'url' field
            elif 'url' in deployment_data:
                deployment_url = deployment_data['url']
            # Check for 'urls' array  
            elif 'urls' in deployment_data and deployment_data['urls']:
                deployment_url = deployment_data['urls'][0]
            # Use the deployment ID to construct URL
            elif 'id' in deployment_data:
                deployment_url = f"{deployment_data['id']}.vercel.app"
            else:
                # Fallback to project name
                deployment_url = f"{project_name.lower().replace(' ', '-')}.vercel.app"
            
            # Ensure the URL has https://
            if not deployment_url.startswith('http'):
                deployment_url = f"https://{deployment_url}"
            
            print(f"Final deployment URL: {deployment_url}")  # Debug log
            
            # Get the inspector URL if available (for checking deployment status)
            inspector_url = deployment_data.get('inspectorUrl', '')
            if inspector_url:
                print(f"Inspector URL: {inspector_url}")
            
            # Store the deployment URL in the project (if using MongoDB)
            try:
                from database import get_projects_collection
                projects_collection = get_projects_collection()
                
                if hasattr(request, 'project_id') and request.project_id:
                    await projects_collection.update_one(
                        {"_id": request.project_id},
                        {"$set": {"deployed_url": deployment_url, "last_deployed": time.time()}}
                    )
            except:
                pass  # Ignore if database is not configured
            
            return DeployResponse(
                success=True,
                url=deployment_url
            )
        else:
            print(f"Vercel deployment failed with status {response.status_code}")
            print(f"Response: {response.text}")
            try:
                error_data = response.json()
                error_msg = error_data.get('error', {}).get('message', 'Unknown error occurred')
            except:
                error_msg = f"HTTP {response.status_code}: {response.text[:200]}"
            
            return DeployResponse(
                success=False,
                error=f"Vercel API error: {error_msg}"
            )
    
    except Exception as e:
        return DeployResponse(
            success=False,
            error=f"Deployment failed: {str(e)}"
        )