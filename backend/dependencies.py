from fastapi import Depends, HTTPException, status, Request
from database import get_users_collection
from auth import verify_token
import os
from dotenv import load_dotenv

load_dotenv()


async def get_current_user(request: Request) -> dict:
    """Get current user from JWT token in cookie"""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    # Get token from cookie
    token = request.cookies.get("access_token")
    if not token:
        raise credentials_exception
    
    # Verify token and get email
    email = verify_token(token, credentials_exception)
    
    # Get user from database
    users_collection = get_users_collection()
    user = await users_collection.find_one({"email": email})
    if user is None:
        raise credentials_exception
    
    return user


async def get_current_user_optional(request: Request) -> dict:
    """Get current user from JWT token in cookie, return None if not authenticated"""
    try:
        return await get_current_user(request)
    except HTTPException:
        return None