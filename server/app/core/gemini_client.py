"""
Google Gemini AI Client for resume analysis
"""
import google.generativeai as genai
from app.core.config import settings
import json

class GeminiClient:
    """Google Gemini AI client"""
    
    def __init__(self):
        """Initialize Gemini client"""
        self.model = None
        self._configure()
    
    def _configure(self):
        """Configure Gemini API"""
        try:
            genai.configure(api_key=settings.GOOGLE_API_KEY)
            self.model = genai.GenerativeModel(settings.GEMINI_MODEL)
        except Exception as e:
            print(f"⚠️  Failed to configure Gemini: {e}")
    
    async def extract_skills_from_resume(self, resume_text: str) -> dict:
        """
        Extract skills from resume text using Gemini
        
        Args:
            resume_text: Text content from resume
            
        Returns:
            Dictionary with structured skills data
        """
        if not self.model:
            raise Exception("Gemini model not configured")
        
        prompt = f"""
        Analyze the following resume and extract skills in a structured format.
        Return ONLY a valid JSON object (no markdown, no additional text) with the following structure:
        {{
            "skills": [
                {{
                    "name": "skill name",
                    "category": "Technical Skills|Soft Skills|Domain Knowledge|Languages",
                    "proficiency": 0-100,
                    "level": "Beginner|Intermediate|Advanced|Native"
                }}
            ]
        }}
        
        Guidelines:
        - For Technical Skills: Programming languages, frameworks, tools, technologies
        - For Soft Skills: Leadership, communication, teamwork, problem-solving, etc.
        - For Domain Knowledge: Industry expertise, business domains, methodologies
        - For Languages: Spoken/written languages
        - Proficiency: Estimate based on experience level and context (0-100)
        - Level: Beginner (0-40), Intermediate (41-70), Advanced (71-100), Native (languages only)
        
        Resume:
        {resume_text}
        
        Return ONLY the JSON object, no additional text or markdown formatting.
        """
        
        try:
            response = self.model.generate_content(prompt)
            result_text = response.text.strip()
            
            # Remove markdown code blocks if present
            if result_text.startswith("```json"):
                result_text = result_text[7:]
            if result_text.startswith("```"):
                result_text = result_text[3:]
            if result_text.endswith("```"):
                result_text = result_text[:-3]
            
            result_text = result_text.strip()
            
            # Parse JSON response
            skills_data = json.loads(result_text)
            
            # Validate structure
            if "skills" not in skills_data:
                skills_data = {"skills": []}
            
            # Ensure each skill has required fields
            validated_skills = []
            for skill in skills_data.get("skills", []):
                if "name" in skill and "category" in skill:
                    validated_skill = {
                        "name": skill["name"],
                        "category": skill.get("category", "Technical Skills"),
                        "proficiency": min(100, max(0, skill.get("proficiency", 50))),
                        "level": skill.get("level", "Intermediate")
                    }
                    validated_skills.append(validated_skill)
            
            return {"skills": validated_skills}
            
        except json.JSONDecodeError as e:
            print(f"Failed to parse Gemini response: {e}")
            print(f"Response text: {result_text}")
            return {"skills": []}
        except Exception as e:
            print(f"Error extracting skills with Gemini: {e}")
            return {"skills": []}
    
    async def generate_test_questions(self, skills: list, difficulty: str, num_questions: int = 20) -> list:
        """
        Generate MCQ test questions using Gemini AI
        
        Args:
            skills: List of skills to test
            difficulty: easy, medium, or hard
            num_questions: Number of questions to generate
            
        Returns:
            List of question dictionaries
        """
        if not self.model:
            raise Exception("Gemini model not configured")
        
        skills_text = ", ".join(skills)
        
        prompt = f"""
        Generate exactly {num_questions} multiple-choice questions (MCQ) for testing knowledge in these skills: {skills_text}
        
        Difficulty level: {difficulty}
        
        Return ONLY a valid JSON object (no markdown, no additional text) with the following structure:
        {{
            "questions": [
                {{
                    "question": "question text",
                    "options": ["A. option1", "B. option2", "C. option3", "D. option4"],
                    "correct_answer": "B. option2",
                    "skill": "skill name from the list"
                }}
            ]
        }}
        
        Guidelines:
        - For {difficulty} difficulty:
          * easy: Basic concepts, definitions, simple applications
          * medium: Moderate complexity, require understanding and analysis
          * hard: Advanced concepts, complex problem-solving, edge cases
        - Each question must have exactly 4 options (A, B, C, D)
        - Options should be clearly labeled with letters (A., B., C., D.)
        - correct_answer must exactly match one of the options
        - Distribute questions evenly across all skills
        - Questions should be clear, unambiguous, and professionally written
        - Avoid trick questions or ambiguous wording
        
        Return ONLY the JSON object, no additional text or markdown formatting.
        """
        
        try:
            response = self.model.generate_content(prompt)
            result_text = response.text.strip()
            
            # Remove markdown code blocks if present
            if result_text.startswith("```json"):
                result_text = result_text[7:]
            if result_text.startswith("```"):
                result_text = result_text[3:]
            if result_text.endswith("```"):
                result_text = result_text[:-3]
            
            result_text = result_text.strip()
            
            # Parse JSON response
            questions_data = json.loads(result_text)
            
            if "questions" not in questions_data:
                questions_data = {"questions": []}
            
            return questions_data["questions"]
            
        except json.JSONDecodeError as e:
            print(f"Failed to parse Gemini response: {e}")
            print(f"Response text: {result_text}")
            return []
        except Exception as e:
            print(f"Error generating questions with Gemini: {e}")
            return []
    
    async def generate_test_feedback(self, skills: list, score: float, difficulty: str, total_questions: int, correct_answers: int) -> dict:
        """
        Generate personalized feedback for test results using Gemini AI
        
        Args:
            skills: List of skills tested
            score: Percentage score
            difficulty: Difficulty level
            total_questions: Total number of questions
            correct_answers: Number of correct answers
            
        Returns:
            Dictionary with feedback, strengths, and improvements
        """
        if not self.model:
            raise Exception("Gemini model not configured")
        
        skills_text = ", ".join(skills)
        
        prompt = f"""
        Generate personalized feedback for a test result.
        
        Test Details:
        - Skills tested: {skills_text}
        - Difficulty: {difficulty}
        - Score: {correct_answers}/{total_questions} ({score:.1f}%)
        
        Return ONLY a valid JSON object (no markdown, no additional text) with the following structure:
        {{
            "feedback": "detailed constructive feedback paragraph",
            "strengths": ["strength1", "strength2", "strength3"],
            "improvements": ["area1", "area2", "area3"]
        }}
        
        Guidelines:
        - feedback: 2-3 sentences of personalized, constructive feedback
          * For scores >= 80%: Emphasize excellence and suggest advanced topics
          * For scores 60-79%: Acknowledge good performance, suggest specific improvements
          * For scores < 60%: Be encouraging, suggest foundational review
        - strengths: 2-4 specific areas where they performed well
        - improvements: 2-4 specific areas to focus on for better results
        - Keep tone professional, encouraging, and actionable
        
        Return ONLY the JSON object, no additional text or markdown formatting.
        """
        
        try:
            response = self.model.generate_content(prompt)
            result_text = response.text.strip()
            
            # Remove markdown code blocks if present
            if result_text.startswith("```json"):
                result_text = result_text[7:]
            if result_text.startswith("```"):
                result_text = result_text[3:]
            if result_text.endswith("```"):
                result_text = result_text[:-3]
            
            result_text = result_text.strip()
            
            # Parse JSON response
            feedback_data = json.loads(result_text)
            
            return feedback_data
            
        except json.JSONDecodeError as e:
            print(f"Failed to parse Gemini response: {e}")
            print(f"Response text: {result_text}")
            return {
                "feedback": "Test completed successfully. Keep practicing to improve your skills.",
                "strengths": skills[:2],
                "improvements": ["Practice more", "Review fundamentals"]
            }
        except Exception as e:
            print(f"Error generating feedback with Gemini: {e}")
            return {
                "feedback": "Test completed successfully. Keep practicing to improve your skills.",
                "strengths": skills[:2],
                "improvements": ["Practice more", "Review fundamentals"]
            }
    
    async def test_connection(self):
        """Test Gemini API connection"""
        if not self.model:
            raise Exception("Gemini model not configured")
        
        response = self.model.generate_content("Say 'Hello'")
        return response.text

# Global Gemini client instance
gemini_client = GeminiClient()
