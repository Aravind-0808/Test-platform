"""
Update resume endpoint for auth
"""
from fastapi import UploadFile, File, HTTPException, status
import os
from pathlib import Path
from datetime import datetime

async def update_user_resume(
    current_user: dict,
    resume: UploadFile,
    users_collection,
    settings,
    extract_text_from_resume,
    gemini_client
):
    """Update user's resume and extract skills"""
    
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
    
    await users_collection.update_one(
        {"_id": current_user["_id"]},
        {"$set": update_data}
    )
    
    # Get updated user
    updated_user = await users_collection.find_one({"_id": current_user["_id"]})
    updated_user["_id"] = str(updated_user["_id"])
    
    return updated_user
