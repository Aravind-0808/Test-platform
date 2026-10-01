"""
Test schemas for MongoDB
"""
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

class Question(BaseModel):
    """Question schema"""
    question: str
    options: List[str]
    correct_answer: str
    skill: str

class TestCreate(BaseModel):
    """Schema for creating a test"""
    skills: List[str]
    difficulty: str  # easy, medium, hard
    num_questions: int = 20

class TestAnswer(BaseModel):
    """Test answer schema"""
    question_index: int
    selected_answer: str

class TestSubmission(BaseModel):
    """Test submission schema"""
    test_id: str
    answers: List[TestAnswer]
    time_taken: int  # in seconds

class TestResponse(BaseModel):
    """Test response schema"""
    id: str = Field(alias="_id")
    user_id: str
    skills: List[str]
    difficulty: str
    questions: List[Question]
    created_at: datetime
    
    class Config:
        populate_by_name = True

class TestResult(BaseModel):
    """Test result schema"""
    id: str = Field(alias="_id")
    test_id: str
    user_id: str
    score: int
    total_questions: int
    percentage: float
    grade: str
    status: str
    feedback: str
    strengths: List[str]
    improvements: List[str]
    time_taken: int
    category: str
    skills: List[str]
    difficulty: str
    created_at: datetime
    
    class Config:
        populate_by_name = True
