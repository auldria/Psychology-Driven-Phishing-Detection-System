import requests
import json

def test_analyze():
    url = "http://127.0.0.1:5001/analyze"
    payload = {
        "type": "email",
        "subject": "TEST SCAN TODAY",
        "content": "This is a test scan to verify database logging.",
        "user_id": 1
    }
    
    try:
        response = requests.post(url, json=payload)
        print(f"Status: {response.status_code}")
        print(f"Response: {response.json().get('verdict', 'No verdict')}")
    except Exception as e:
        print(f"Request failed: {e}")

if __name__ == "__main__":
    test_analyze()
