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


class ImageAnalysisRequest(BaseModel):
    image_data: str  # base64 encoded image


async def analyze_image_stream(image_data: str):
    try:
        messages = [{
            "role": "system", 
            "content": "You are an expert web developer who can analyze design images and create detailed prompts to recreate them as modern websites."
        }, {
            "role": "user", 
            "content": f"""Analyze this image and generate a detailed prompt to recreate this design as a modern website.

          Image: {image_data}
          
          Instructions:
          - Describe the layout, colors, typography, and components you see
          - Convert the design into a comprehensive web development prompt
          - Include specific HTML/CSS implementation details
          - Focus on modern web technologies and responsive design
          - Return only the website generation prompt, no explanations"""
        }]
        
        stream = groq_client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=messages,
            temperature=0.7,
            max_tokens=2000,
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
async def analyze_image(
    request: ImageAnalysisRequest,
    current_user: UserModel = Depends(get_current_user_optional)
):
    """Analyze image and generate website prompt"""
    return StreamingResponse(
        analyze_image_stream(request.image_data),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )