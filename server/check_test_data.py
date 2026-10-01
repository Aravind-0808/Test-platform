"""
Script to check test results in MongoDB
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "eighthex_test")

async def check_test_data():
    """Check test results in database"""
    
    # Connect to MongoDB
    client = AsyncIOMotorClient(MONGODB_URL)
    db = client[DB_NAME]
    
    print("=" * 60)
    print("🔍 CHECKING TEST RESULTS IN DATABASE")
    print("=" * 60)
    
    # Get all users
    print("\n📋 USERS IN DATABASE:")
    print("-" * 60)
    users_cursor = db.users.find({})
    async for user in users_cursor:
        print(f"User: {user.get('full_name', 'N/A')}")
        print(f"  Email: {user.get('email', 'N/A')}")
        print(f"  ID: {user['_id']}")
        print(f"  ID Type: {type(user['_id'])}")
        print(f"  Skills Count: {len(user.get('skills', []))}")
        print()
    
    # Get all test results
    print("\n📊 TEST RESULTS IN DATABASE:")
    print("-" * 60)
    results_cursor = db.test_results.find({})
    test_count = 0
    async for result in results_cursor:
        test_count += 1
        print(f"Test #{test_count}:")
        print(f"  Test ID: {result['_id']}")
        print(f"  User ID: {result.get('user_id', 'N/A')}")
        print(f"  User ID Type: {type(result.get('user_id'))}")
        print(f"  Category: {result.get('category', 'N/A')}")
        print(f"  Skills: {result.get('skills', [])}")
        print(f"  Difficulty: {result.get('difficulty', 'N/A')}")
        print(f"  Score: {result.get('score', 0)}/{result.get('total_questions', 0)}")
        print(f"  Percentage: {result.get('percentage', 0)}%")
        print(f"  Grade: {result.get('grade', 'N/A')}")
        print(f"  Status: {result.get('status', 'N/A')}")
        print(f"  Created: {result.get('created_at', 'N/A')}")
        print()
    
    if test_count == 0:
        print("❌ No test results found in database!")
    else:
        print(f"✅ Total test results: {test_count}")
    
    # Get all tests
    print("\n📝 TESTS IN DATABASE:")
    print("-" * 60)
    tests_cursor = db.tests.find({})
    test_count = 0
    async for test in tests_cursor:
        test_count += 1
        print(f"Test #{test_count}:")
        print(f"  Test ID: {test['_id']}")
        print(f"  User ID: {test.get('user_id', 'N/A')}")
        print(f"  User ID Type: {type(test.get('user_id'))}")
        print(f"  Skills: {test.get('skills', [])}")
        print(f"  Difficulty: {test.get('difficulty', 'N/A')}")
        print(f"  Questions: {len(test.get('questions', []))}")
        print(f"  Status: {test.get('status', 'N/A')}")
        print(f"  Created: {test.get('created_at', 'N/A')}")
        print()
    
    if test_count == 0:
        print("❌ No tests found in database!")
    else:
        print(f"✅ Total tests: {test_count}")
    
    # Check for user_id mismatches
    print("\n🔍 CHECKING FOR USER_ID MISMATCHES:")
    print("-" * 60)
    
    # Get first user
    first_user = await db.users.find_one({})
    if first_user:
        user_id = first_user['_id']
        print(f"Testing with user_id: {user_id} (type: {type(user_id)})")
        
        # Try querying with ObjectId
        obj_count = await db.test_results.count_documents({"user_id": user_id})
        print(f"  Results with ObjectId: {obj_count}")
        
        # Try querying with string
        str_count = await db.test_results.count_documents({"user_id": str(user_id)})
        print(f"  Results with String: {str_count}")
        
        if obj_count == 0 and str_count > 0:
            print("\n⚠️  ISSUE FOUND: Test results stored with STRING user_id, but querying with ObjectId!")
            print("💡 SOLUTION: Need to update query to use string user_id OR migrate data")
        elif obj_count > 0 and str_count == 0:
            print("\n✅ Data correctly stored with ObjectId user_id")
        elif obj_count == 0 and str_count == 0:
            print("\n❌ No test results found for this user at all!")
    
    print("\n" + "=" * 60)
    
    # Close connection
    client.close()

if __name__ == "__main__":
    asyncio.run(check_test_data())
