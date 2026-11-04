import asyncio
from fastapi.testclient import TestClient
from app.main import app
import sys

def run_test():
    client = TestClient(app)
    try:
        response = client.post("/api/v1/auth/register", json={"username": "testuser3", "password": "testpassword"})
        print(response.status_code)
        print(response.text)
    except Exception as e:
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    run_test()
