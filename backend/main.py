from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import os
from dotenv import load_dotenv

# Import database and models
from database import connect_to_mongo, close_mongo_connection
from routes import auth, projects, versions, generate, enhance, image, deploy

load_dotenv()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await connect_to_mongo()
    yield
    # Shutdown
    await close_mongo_connection()


app = FastAPI(title="WebGenAI API", version="2.0.0", lifespan=lifespan)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",  # Added port 5174
        "http://localhost:3000",
        os.getenv("FRONTEND_URL", "http://localhost:5173")
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["authentication"])
app.include_router(projects.router, prefix="/api/projects", tags=["projects"])
app.include_router(versions.router, prefix="/api/projects", tags=["versions"])
app.include_router(generate.router, prefix="/api/generate", tags=["generation"])
app.include_router(enhance.router, prefix="/api/enhance-prompt", tags=["enhancement"])
app.include_router(image.router, prefix="/api/generate-from-image", tags=["image-analysis"])
app.include_router(deploy.router, prefix="/api/deploy", tags=["deployment"])


@app.get("/")
async def root():
    return {"message": "WebGenAI API v2.0 - JWT Auth Ready"}


@app.get("/health")
async def health_check():
    return {"status": "healthy", "version": "2.0.0"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)