from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from groq import Groq
import os
import json
import asyncio
from dotenv import load_dotenv
import sys
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from dependencies import get_current_user_optional
from models import UserModel

load_dotenv()

router = APIRouter()
groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))


class EnhanceRequest(BaseModel):
    prompt: str


async def enhance_stream(prompt: str):
    try:
        messages = [{
            "role": "system", 
            "content": "You are a professional frontend development prompt enhancer. Take rough user prompts and make them detailed, technical, and comprehensive."
        }, {
            "role": "user", 
            "content": f"""Enhance this rough prompt into a detailed, professional frontend development prompt: "{prompt}"
          
          Instructions:
          - Rewrite it to be more specific and technical
          - Add relevant frontend technologies and best practices
          - Include specific design elements, layout details, and functionality
          - Make it comprehensive but concise
          - Focus on modern web development practices
          - Return only the enhanced prompt text, no explanations"""
        }]
        
        stream = groq_client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=messages,
            temperature=0.7,
            max_tokens=1000,
            stream=True,
        )
        
        full_response = ""
        
        for chunk in stream:
            if chunk.choices[0].delta.content is not None:
                token = chunk.choices[0].delta.content
                full_response += token
                
                yield f"data: {json.dumps({'token': token})}\n\n"
                await asyncio.sleep(0.01)
        
        clean_response = full_response.strip()
        if clean_response.startswith("```"):
            lines = clean_response.split("\n")
            clean_response = "\n".join(lines[1:-1] if lines[-1] == "```" else lines[1:])
        
        yield f"data: {json.dumps({'done': True, 'fullCode': clean_response})}\n\n"
        
    except Exception as e:
        yield f"data: {json.dumps({'error': str(e)})}\n\n"


@router.post("/")
async def enhance_prompt(
    request: EnhanceRequest,
    current_user: UserModel = Depends(get_current_user_optional)
):
    """Enhance a user prompt with AI"""
    return StreamingResponse(
        enhance_stream(request.prompt),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )