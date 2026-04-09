from fastapi import APIRouter, Depends, HTTPException, status, Response, Request
from fastapi.responses import RedirectResponse
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from database import get_users_collection
from models import UserModel, user_to_dict
from schemas import User as UserSchema
from auth import create_access_token
from dependencies import get_current_user
import os
from dotenv import load_dotenv
import httpx
import secrets
from urllib.parse import urlencode
import bcrypt
from pydantic import BaseModel

load_dotenv(os.path.join(os.path.dirname(__file__), '..', '.env'))

router = APIRouter()

# Google OAuth configuration
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET")
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")


@router.get("/google")
async def login_google(request: Request):
    """Redirect to Google OAuth"""
    state = secrets.token_urlsafe(32)
    redirect_uri = f"{str(request.base_url).rstrip('/')}/api/auth/google/callback"
    
    params = {
        'client_id': GOOGLE_CLIENT_ID,
        'redirect_uri': redirect_uri,
        'scope': 'openid email profile',
        'response_type': 'code',
        'state': state
    }
    
    google_auth_url = f"https://accounts.google.com/o/oauth2/v2/auth?{urlencode(params)}"
    return RedirectResponse(url=google_auth_url)


@router.get("/google/callback")
async def google_callback(request: Request, code: str = None, state: str = None):
    """Handle Google OAuth callback"""
    try:
        if not code:
            raise HTTPException(status_code=400, detail="Authorization code not provided")
        
        # Exchange authorization code for access token
        redirect_uri = f"{str(request.base_url).rstrip('/')}/api/auth/google/callback"
        
        token_data = {
            'client_id': GOOGLE_CLIENT_ID,
            'client_secret': GOOGLE_CLIENT_SECRET,
            'code': code,
            'grant_type': 'authorization_code',
            'redirect_uri': redirect_uri
        }
        
        async with httpx.AsyncClient() as client:
            # Get access token
            token_response = await client.post(
                'https://oauth2.googleapis.com/token',
                data=token_data
            )
            token_response.raise_for_status()
            token_json = token_response.json()
            
            access_token = token_json.get('access_token')
            if not access_token:
                raise HTTPException(status_code=400, detail="Failed to get access token")
            
            # Get user info from Google
            user_response = await client.get(
                'https://www.googleapis.com/oauth2/v2/userinfo',
                headers={'Authorization': f'Bearer {access_token}'}
            )
            user_response.raise_for_status()
            user_info = user_response.json()
        
        email = user_info.get('email')
        name = user_info.get('name')
        picture = user_info.get('picture')
        
        if not email:
            raise HTTPException(status_code=400, detail="Failed to get user email from Google")
        
        # Check if user exists, create if not
        users_collection = get_users_collection()
        user = await users_collection.find_one({"email": email})
        
        if not user:
            user_doc = {
                "email": email,
                "name": name,
                "picture": picture,
                "auth_provider": "google",
                "hashed_password": None
            }
            result = await users_collection.insert_one(user_doc)
            user = await users_collection.find_one({"_id": result.inserted_id})
        else:
            # Update user info
            await users_collection.update_one(
                {"email": email},
                {"$set": {"name": name, "picture": picture}}
            )
        
        # Create JWT token
        jwt_token = create_access_token(data={"sub": email})
        
        # Set token in httpOnly cookie and redirect to frontend
        response = RedirectResponse(url=FRONTEND_URL)
        response.set_cookie(
            key="access_token",
            value=jwt_token,
            httponly=True,
            max_age=60 * 60 * 24 * 7,  # 7 days
            samesite="lax",
            secure=False  # Set to True in production with HTTPS
        )
        
        return response
        
    except Exception as e:
        print(f"OAuth error: {e}")
        raise HTTPException(status_code=400, detail=f"OAuth authentication failed: {str(e)}")


@router.get("/me", response_model=UserSchema)
async def get_current_user_info(current_user: dict = Depends(get_current_user)):
    """Get current user info"""
    # Convert MongoDB document to response model
    return UserSchema(
        id=str(current_user["_id"]),
        email=current_user["email"],
        name=current_user["name"],
        picture=current_user.get("picture"),
        created_at=current_user.get("created_at")
    )


@router.post("/logout")
async def logout(response: Response):
    """Logout user by clearing cookie"""
    response = Response(status_code=200)
    response.delete_cookie(key="access_token", httponly=True, samesite="lax")
    return {"message": "Successfully logged out"}


# Pydantic models for request bodies
class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str

class LoginRequest(BaseModel):
    email: str
    password: str

class ForgotPasswordRequest(BaseModel):
    email: str


@router.post("/register")
async def register(request: RegisterRequest, response: Response):
    """Register a new user with email and password"""
    try:
        # Check if user already exists
        users_collection = get_users_collection()
        existing_user = await users_collection.find_one({"email": request.email})
        if existing_user:
            raise HTTPException(
                status_code=400,
                detail="User with this email already exists"
            )
        
        # Hash the password
        hashed_password = bcrypt.hashpw(request.password.encode('utf-8'), bcrypt.gensalt())
        
        # Create new user
        user_doc = {
            "email": request.email,
            "name": request.name,
            "hashed_password": hashed_password.decode('utf-8'),
            "auth_provider": "email",
            "picture": None
        }
        result = await users_collection.insert_one(user_doc)
        user = await users_collection.find_one({"_id": result.inserted_id})
        
        # Create JWT token
        jwt_token = create_access_token(data={"sub": user["email"]})
        
        # Set token in httpOnly cookie
        response.set_cookie(
            key="access_token",
            value=jwt_token,
            httponly=True,
            max_age=60 * 60 * 24 * 7,  # 7 days
            samesite="lax",
            secure=False  # Set to True in production with HTTPS
        )
        
        return {
            "user": {
                "id": str(user["_id"]),
                "name": user["name"],
                "email": user["email"],
                "picture": user.get("picture")
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Registration error: {e}")
        raise HTTPException(status_code=500, detail="Registration failed")


@router.post("/login")
async def login(request: LoginRequest, response: Response):
    """Login with email and password"""
    try:
        # Find user by email
        users_collection = get_users_collection()
        user = await users_collection.find_one({"email": request.email})
        if not user or not user.get("hashed_password"):
            raise HTTPException(
                status_code=401,
                detail="Invalid email or password"
            )
        
        # Verify password
        if not bcrypt.checkpw(request.password.encode('utf-8'), user["hashed_password"].encode('utf-8')):
            raise HTTPException(
                status_code=401,
                detail="Invalid email or password"
            )
        
        # Create JWT token
        jwt_token = create_access_token(data={"sub": user["email"]})
        
        # Set token in httpOnly cookie
        response.set_cookie(
            key="access_token",
            value=jwt_token,
            httponly=True,
            max_age=60 * 60 * 24 * 7,  # 7 days
            samesite="lax",
            secure=False  # Set to True in production with HTTPS
        )
        
        return {
            "user": {
                "id": str(user["_id"]),
                "name": user["name"],
                "email": user["email"],
                "picture": user.get("picture")
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Login error: {e}")
        raise HTTPException(status_code=500, detail="Login failed")


@router.post("/forgot-password")
async def forgot_password(request: ForgotPasswordRequest):
    """Send password reset link (placeholder implementation)"""
    try:
        # Check if email exists in database
        users_collection = get_users_collection()
        user = await users_collection.find_one({"email": request.email})
        
        # Always return success message for security (don't reveal if email exists)
        return {"message": "Reset link sent if email exists"}
        
    except Exception as e:
        print(f"Forgot password error: {e}")
        return {"message": "Reset link sent if email exists"}