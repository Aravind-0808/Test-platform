"""
MongoDB database configuration and connection management
"""
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import MongoClient
from typing import Optional
from app.core.config import settings

class MongoDB:
    """MongoDB connection manager"""
    client: Optional[AsyncIOMotorClient] = None
    db = None

mongodb = MongoDB()

async def connect_to_mongo():
    """Connect to MongoDB"""
    mongodb.client = AsyncIOMotorClient(settings.MONGO_URL)
    mongodb.db = mongodb.client[settings.MONGO_DB_NAME]
    print(f"✅ Connected to MongoDB: {settings.MONGO_DB_NAME}")

async def close_mongo_connection():
    """Close MongoDB connection"""
    if mongodb.client:
        mongodb.client.close()
        print("🔒 MongoDB connection closed")

def get_db():
    """Get MongoDB database instance"""
    return mongodb.db

def get_client():
    """Get MongoDB client instance"""
    return mongodb.client

# Collections
def get_users_collection():
    """Get users collection"""
    return mongodb.db.users
