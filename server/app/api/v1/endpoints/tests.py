"""
Test endpoints for generating and managing tests
"""
from fastapi import APIRouter, HTTPException, status, Depends
from typing import List
from bson import ObjectId
from datetime import datetime

from app.schemas.test import (
    TestCreate, TestResponse, TestSubmission, TestResult, Question
)
from app.core.security import get_current_user
from app.core.database import get_users_collection
from app.core.gemini_client import gemini_client

router = APIRouter()

# Collection getters
def get_tests_collection():
    from app.core.database import mongodb
    return mongodb.db.tests

def get_test_results_collection():
    from app.core.database import mongodb
    return mongodb.db.test_results

@router.get("/skills")
async def get_user_skills(current_user: dict = Depends(get_current_user)):
    """Get user's skills for test creation"""
    skills = current_user.get("skills", [])
    
    if not skills:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No skills found. Please upload a resume first."
        )
    
    # Extract unique skill names
    skill_names = list(set([skill["name"] for skill in skills if "name" in skill]))
    
    print(f"✅ Retrieved {len(skill_names)} skills for user: {skill_names}")
    
    return {"skills": skill_names}

@router.post("/generate", response_model=TestResponse)
async def generate_test(
    test_data: TestCreate,
    current_user: dict = Depends(get_current_user)
):
    """Generate test questions using Gemini AI"""
    tests_collection = get_tests_collection()
    
    if not test_data.skills:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please select at least one skill"
        )
    
    print(f"🎯 Generating {test_data.num_questions} {test_data.difficulty} questions for skills: {', '.join(test_data.skills)}")
    
    # Generate questions using Gemini
    try:
        questions = await gemini_client.generate_test_questions(
            skills=test_data.skills,
            difficulty=test_data.difficulty,
            num_questions=test_data.num_questions
        )
        
        print(f"✅ Generated {len(questions)} questions")
        
    except Exception as e:
        print(f"❌ Failed to generate questions: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate test questions. Please try again."
        )
    
    # Save test to database
    test_doc = {
        "user_id": current_user["_id"],
        "skills": test_data.skills,
        "difficulty": test_data.difficulty,
        "questions": [q.dict() if hasattr(q, 'dict') else q for q in questions],
        "created_at": datetime.utcnow()
    }
    
    result = await tests_collection.insert_one(test_doc)
    test_doc["_id"] = str(result.inserted_id)
    
    return test_doc

@router.post("/submit", response_model=TestResult)
async def submit_test(
    submission: TestSubmission,
    current_user: dict = Depends(get_current_user)
):
    """Submit test and get AI-generated feedback"""
    tests_collection = get_tests_collection()
    test_results_collection = get_test_results_collection()
    
    # Get test
    try:
        test = await tests_collection.find_one({"_id": ObjectId(submission.test_id)})
    except:
        raise HTTPException(status_code=400, detail="Invalid test ID")
    
    if not test:
        raise HTTPException(status_code=404, detail="Test not found")
    
    # Calculate score
    correct_count = 0
    total_questions = len(test["questions"])
    
    for answer in submission.answers:
        question = test["questions"][answer.question_index]
        if answer.selected_answer == question["correct_answer"]:
            correct_count += 1
    
    percentage = (correct_count / total_questions) * 100
    
    # Calculate grade (matching GradeExplanation page)
    if percentage >= 95:
        grade = "A+"
        status_text = "Excellent"
    elif percentage >= 90:
        grade = "A"
        status_text = "Excellent"
    elif percentage >= 85:
        grade = "B+"
        status_text = "Good"
    elif percentage >= 80:
        grade = "B"
        status_text = "Above Average"
    elif percentage >= 70:
        grade = "C"
        status_text = "Satisfactory"
    elif percentage >= 40:
        grade = "D"
        status_text = "Needs Improvement"
    else:
        grade = "F"
        status_text = "Unsatisfactory"
    
    print(f"📊 Test submitted: {correct_count}/{total_questions} ({percentage:.1f}%)")
    
    # Generate AI feedback
    try:
        print("🤖 Generating AI feedback...")
        feedback_data = await gemini_client.generate_test_feedback(
            skills=test["skills"],
            score=percentage,
            difficulty=test["difficulty"],
            total_questions=total_questions,
            correct_answers=correct_count
        )
        
        feedback = feedback_data.get("feedback", "Good effort on the test.")
        strengths = feedback_data.get("strengths", [])
        improvements = feedback_data.get("improvements", [])
        
        print(f"✅ Feedback generated")
        
    except Exception as e:
        print(f"⚠️  Failed to generate feedback: {e}")
        feedback = "Test completed successfully."
        strengths = test["skills"][:2]
        improvements = ["Practice more", "Review concepts"]
    
    # Save result
    result_doc = {
        "test_id": submission.test_id,
        "user_id": str(current_user["_id"]),  # Store as string to match existing data
        "score": correct_count,
        "total_questions": total_questions,
        "percentage": round(percentage, 2),
        "grade": grade,
        "status": status_text,
        "feedback": feedback,
        "strengths": strengths,
        "improvements": improvements,
        "time_taken": submission.time_taken,
        "category": ", ".join(test["skills"]),
        "skills": test["skills"],
        "difficulty": test["difficulty"],
        "created_at": datetime.utcnow()
    }
    
    print(f"💾 Saving test result with user_id: {result_doc['user_id']} (type: {type(result_doc['user_id'])})")
    
    result = await test_results_collection.insert_one(result_doc)
    result_doc["_id"] = str(result.inserted_id)
    result_doc["user_id"] = str(result_doc["user_id"])
    
    return result_doc

@router.get("/results", response_model=List[TestResult])
async def get_test_results(
    skip: int = 0,
    limit: int = 100,
    current_user: dict = Depends(get_current_user)
):
    """Get user's test results"""
    test_results_collection = get_test_results_collection()
    
    # Use string user_id since data is stored as strings
    user_id = str(current_user["_id"])
    
    print(f"🔍 Fetching test results for user_id: {user_id}")
    
    cursor = test_results_collection.find({"user_id": user_id}).sort("created_at", -1).skip(skip).limit(limit)
    results = []
    async for result in cursor:
        result["_id"] = str(result["_id"])
        result["user_id"] = str(result["user_id"])
        results.append(result)
    
    print(f"✅ Found {len(results)} test results")
    
    return results

@router.get("/history", response_model=List[dict])
async def get_test_history(
    skip: int = 0,
    limit: int = 100,
    current_user: dict = Depends(get_current_user)
):
    """Get user's test history with details"""
    test_results_collection = get_test_results_collection()
    
    # Use string user_id since data is stored as strings
    user_id = str(current_user["_id"])
    
    print(f"🔍 Fetching test history for user_id: {user_id}")
    
    cursor = test_results_collection.find({"user_id": user_id}).sort("created_at", -1).skip(skip).limit(limit)
    history = []
    async for result in cursor:
        result["_id"] = str(result["_id"])
        result["user_id"] = str(result["user_id"])
        history.append({
            "_id": result["_id"],
            "id": result["_id"],
            "title": f"{result['category']} - {result['difficulty'].capitalize()} Level",
            "date": result["created_at"].strftime("%Y-%m-%d"),
            "score": result["percentage"],
            "percentage": result["percentage"],
            "grade": result["grade"],
            "status": result["status"],
            "time_taken": result['time_taken'],
            "category": result["category"],
            "skills": result["skills"],
            "difficulty": result["difficulty"],
            "feedback": result["feedback"],
            "strengths": result["strengths"],
            "improvements": result["improvements"],
            "created_at": result["created_at"]
        })
    
    print(f"✅ Found {len(history)} test history records")
    
    return history
    
    return history
