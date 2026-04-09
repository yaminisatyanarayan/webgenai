from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from groq import Groq
from typing import Optional, List
import os
import json
import asyncio
from datetime import datetime
from dotenv import load_dotenv
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from dependencies import get_current_user_optional
from models import UserModel
from database import get_versions_collection, get_projects_collection

load_dotenv()

router = APIRouter()
groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))


class ConversationMessage(BaseModel):
    role: str
    content: str


class GenerateRequest(BaseModel):
    prompt: str
    conversationHistory: List[ConversationMessage] = []
    currentCode: Optional[str] = None
    projectId: Optional[str] = None


async def generate_stream(request: GenerateRequest):
    try:
        system_prompt = """You are an expert frontend developer. The user will describe a website or request changes to an existing one. 
        You must return ONLY a complete, self-contained HTML file with embedded CSS and JS. 
        No markdown, no explanation, no code fences. Just raw HTML starting with <!DOCTYPE html>. 
        Make it visually stunning, modern, and professional with smooth animations, gradients, and polished UI.
        Use modern CSS features like CSS Grid, Flexbox, CSS animations, and transitions.
        Include interactive JavaScript features when appropriate.
        Ensure the design is fully responsive and works on all devices.
        For placeholder images, use CSS gradient backgrounds or solid colors instead of external image URLs.
        Never use external image URLs like placeholder.com or unsplash - always use CSS-based placeholders."""
        
        messages = [{"role": "system", "content": system_prompt}]
        
        for msg in request.conversationHistory:
            messages.append({"role": msg.role, "content": msg.content})
        
        user_message = request.prompt
        if request.currentCode:
            user_message = f"Current website code:\n{request.currentCode}\n\nUser request:\n{request.prompt}"
        
        messages.append({"role": "user", "content": user_message})
        
        stream = groq_client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=messages,
            temperature=0.7,
            max_tokens=8000,
            stream=True,
        )
        
        full_response = ""
        
        for chunk in stream:
            if chunk.choices[0].delta.content is not None:
                token = chunk.choices[0].delta.content
                full_response += token
                
                clean_token = token.replace('\n', '\\n').replace('"', '\\"')
                yield f"data: {json.dumps({'token': token})}\n\n"
                await asyncio.sleep(0.01)
        
        clean_response = full_response.strip()
        if clean_response.startswith("```"):
            lines = clean_response.split("\n")
            clean_response = "\n".join(lines[1:-1] if lines[-1] == "```" else lines[1:])
        
        # Save version to MongoDB if project_id is provided
        if request.projectId:
            try:
                versions_collection = get_versions_collection()
                
                # Count existing versions for this project to determine version number
                existing_versions = await versions_collection.count_documents(
                    {"project_id": request.projectId}
                )
                
                # Count lines in generated code
                line_count = len(clean_response.splitlines())
                
                # Create new version document
                version_doc = {
                    "project_id": request.projectId,
                    "prompt": request.prompt,
                    "code": clean_response,
                    "version_number": existing_versions + 1,
                    "line_count": line_count,
                    "created_at": datetime.utcnow()
                }
                
                # Save to MongoDB
                await versions_collection.insert_one(version_doc)
                
                # Update project's updated_at timestamp
                projects_collection = get_projects_collection()
                await projects_collection.update_one(
                    {"_id": request.projectId},
                    {"$set": {"updated_at": datetime.utcnow()}}
                )
                
            except Exception as save_error:
                print(f"Error saving version: {save_error}")
                # Don't fail the generation if version saving fails
        
        yield f"data: {json.dumps({'done': True, 'fullCode': clean_response})}\n\n"
        
    except Exception as e:
        yield f"data: {json.dumps({'error': str(e)})}\n\n"


@router.post("/")
async def generate_website(
    request: GenerateRequest,
    current_user: UserModel = Depends(get_current_user_optional)
):
    """Generate website code using AI (authentication optional for now)"""
    return StreamingResponse(
        generate_stream(request),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )