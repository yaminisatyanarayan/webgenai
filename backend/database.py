import os
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
from typing import Optional

load_dotenv()

# MongoDB connection
MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
DATABASE_NAME = os.getenv("DATABASE_NAME", "webgen_db")

# Global variables for database connection
client: Optional[AsyncIOMotorClient] = None
database = None


async def connect_to_mongo():
    """Create database connection"""
    global client, database
    client = AsyncIOMotorClient(MONGODB_URL)
    database = client[DATABASE_NAME]
    
    # Create indexes
    await create_indexes()
    
    print(f"Connected to MongoDB at {MONGODB_URL}")


async def close_mongo_connection():
    """Close database connection"""
    global client
    if client:
        client.close()
        print("Disconnected from MongoDB")


async def create_indexes():
    """Create database indexes"""
    # Users collection indexes
    users_collection = database.users
    await users_collection.create_index("email", unique=True)
    
    # Projects collection indexes
    projects_collection = database.projects
    await projects_collection.create_index("user_id")
    await projects_collection.create_index("created_at")
    
    # Versions collection indexes
    versions_collection = database.versions
    await versions_collection.create_index("project_id")
    await versions_collection.create_index([("project_id", 1), ("version_number", -1)])
    
    print("Database indexes created")


def get_database():
    """Get database instance"""
    return database


# Collections
def get_users_collection():
    """Get users collection"""
    return database.users


def get_projects_collection():
    """Get projects collection"""
    return database.projects


def get_versions_collection():
    """Get versions collection"""
    return database.versions