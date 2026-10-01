"""
Authentication endpoints
"""
from fastapi import APIRouter, HTTPException, status, Depends, Form, UploadFile, File
from datetime import datetime, timedelta
from bson import ObjectId
import os
from pathlib import Path

from app.schemas.auth import LoginRequest, RegisterRequest, Token, RefreshTokenRequest
from app.schemas.user import UserResponse
from app.core.security import (
    verify_password,
    get_password_hash,
    create_access_token,
    create_refresh_token,
    get_current_user
)
from app.core.database import get_users_collection
from app.core.config import settings
from app.core.gemini_client import gemini_client
from app.core.resume_parser import extract_text_from_resume

router = APIRouter()

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(
    email: str = Form(...),
    password: str = Form(...),
    full_name: str = Form(...),
    resume: UploadFile = File(None)
):
    """Register a new user with optional resume upload"""
    users_collection = get_users_collection()
    
    # Check if user already exists
    existing_user = await users_collection.find_one({"email": email})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Handle resume upload and skill extraction
    resume_path = None
    skills = []
    
    if resume:
        # Create uploads directory if it doesn't exist
        upload_dir = Path(settings.UPLOAD_DIR) / "resumes"
        upload_dir.mkdir(parents=True, exist_ok=True)
        
        # Generate unique filename
        file_extension = os.path.splitext(resume.filename)[1]
        filename = f"{email.split('@')[0]}_{datetime.utcnow().timestamp()}{file_extension}"
        file_path = upload_dir / filename
        
        # Save file
        with open(file_path, "wb") as buffer:
            content = await resume.read()
            buffer.write(content)
        
        resume_path = str(file_path)
        
        # Extract text from resume
        print(f"📄 Extracting text from resume: {resume.filename}")
        resume_text = extract_text_from_resume(resume_path)
        
        if resume_text:
            print(f"✅ Extracted {len(resume_text)} characters from resume")
            print(f"Preview: {resume_text[:200]}...")
            
            # Extract skills using Gemini AI
            try:
                print("🤖 Analyzing resume with Gemini AI...")
                skills_data = await gemini_client.extract_skills_from_resume(resume_text)
                skills = skills_data.get("skills", [])
                print(f"✅ Extracted {len(skills)} skills from resume")
                for skill in skills[:5]:  # Show first 5 skills
                    print(f"   - {skill['name']} ({skill['category']}, {skill['proficiency']}%)")
            except Exception as e:
                print(f"⚠️  Failed to extract skills with Gemini: {e}")
                skills = []
        else:
            print("⚠️  Failed to extract text from resume - PDF might be scanned/image-based")
            print("💡 Tip: Use a text-based PDF or DOCX file for best results")
    
    # Create new user
    user_dict = {
        "email": email,
        "full_name": full_name,
        "hashed_password": get_password_hash(password),
        "role": "admin",  # default to admin for all users
        "is_active": True,
        "is_verified": False,
        "avatar_url": None,
        "resume_path": resume_path,
        "skills": skills,
        "created_at": datetime.utcnow(),
        "updated_at": None,
        "last_login": None
    }
    
    result = await users_collection.insert_one(user_dict)
    user_dict["_id"] = str(result.inserted_id)
    
    return user_dict

@router.post("/login", response_model=Token)
async def login(username: str = Form(...), password: str = Form(...)):
    """Login user and return access token"""
    users_collection = get_users_collection()
    
    # Find user by email (username is email in this case)
    user = await users_collection.find_one({"email": username})
    if not user or not verify_password(password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if not user.get("is_active", True):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive user account"
        )
    
    # Update last login
    await users_collection.update_one(
        {"_id": user["_id"]},
        {"$set": {"last_login": datetime.utcnow()}}
    )
    
    # Create tokens
    access_token = create_access_token(data={"sub": user["email"]})
    refresh_token = create_refresh_token(data={"sub": user["email"]})
    
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer"
    }

@router.post("/refresh", response_model=Token)
async def refresh_token(token_data: RefreshTokenRequest):
    """Refresh access token"""
    from jose import jwt, JWTError
    from app.core.config import settings
    
    try:
        payload = jwt.decode(
            token_data.refresh_token,
            settings.SECRET_KEY,
            algorithms=[settings.ALGORITHM]
        )
        email: str = payload.get("sub")
        token_type: str = payload.get("type")
        
        if email is None or token_type != "refresh":
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid refresh token"
            )
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token"
        )
    
    # Create new tokens
    access_token = create_access_token(data={"sub": email})
    refresh_token = create_refresh_token(data={"sub": email})
    
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer"
    }

@router.get("/me", response_model=UserResponse)
async def get_current_user_info(current_user: dict = Depends(get_current_user)):
    """Get current user information"""
    return current_user

@router.put("/me/resume", response_model=UserResponse)
async def update_resume(
    resume: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    """Update user's resume and extract skills with AI"""
    users_collection = get_users_collection()
    
    # Create uploads directory if it doesn't exist
    upload_dir = Path(settings.UPLOAD_DIR) / "resumes"
    upload_dir.mkdir(parents=True, exist_ok=True)
    
    # Generate unique filename
    file_extension = os.path.splitext(resume.filename)[1]
    filename = f"{current_user['email'].split('@')[0]}_{datetime.utcnow().timestamp()}{file_extension}"
    file_path = upload_dir / filename
    
    # Save file
    with open(file_path, "wb") as buffer:
        content = await resume.read()
        buffer.write(content)
    
    resume_path = str(file_path)
    skills = []
    
    # Extract text from resume
    print(f"📄 Extracting text from updated resume: {resume.filename}")
    resume_text = extract_text_from_resume(resume_path)
    
    if resume_text:
        print(f"✅ Extracted {len(resume_text)} characters from resume")
        print(f"Preview: {resume_text[:200]}...")
        
        # Extract skills using Gemini AI
        try:
            print("🤖 Analyzing resume with Gemini AI...")
            skills_data = await gemini_client.extract_skills_from_resume(resume_text)
            skills = skills_data.get("skills", [])
            print(f"✅ Extracted {len(skills)} skills from resume")
            for skill in skills[:5]:
                print(f"   - {skill['name']} ({skill['category']}, {skill['proficiency']}%)")
        except Exception as e:
            print(f"⚠️  Failed to extract skills with Gemini: {e}")
            skills = []
    else:
        print("⚠️  Failed to extract text from resume")
    
    # Update user document
    update_data = {
        "resume_path": resume_path,
        "skills": skills,
        "updated_at": datetime.utcnow()
    }
    
    # Convert string _id to ObjectId for query
    user_id = ObjectId(current_user["_id"]) if isinstance(current_user["_id"], str) else current_user["_id"]
    
    print(f"🔄 Updating user {current_user['email']} with {len(skills)} skills")
    
    result = await users_collection.update_one(
        {"_id": user_id},
        {"$set": update_data}
    )
    
    print(f"✅ Update result: matched={result.matched_count}, modified={result.modified_count}")
    
    # Get updated user
    updated_user = await users_collection.find_one({"_id": user_id})
    
    if not updated_user:
        print(f"❌ Failed to find user after update: {user_id}")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found after update"
        )
    
    updated_user["_id"] = str(updated_user["_id"])
    print(f"✅ Returning updated user with {len(updated_user.get('skills', []))} skills")
    
    return updated_user

@router.post("/logout")
async def logout(current_user: dict = Depends(get_current_user)):
    """Logout user (client should delete tokens)"""
    return {"message": "Successfully logged out"}
