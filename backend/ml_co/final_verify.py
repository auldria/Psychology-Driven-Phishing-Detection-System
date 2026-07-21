import requests
import json

BASE_URL = "http://127.0.0.1:5001"

def test_endpoints():
    print("--- TESTING HEALTH ---")
    try:
        r = requests.get(f"{BASE_URL}/api/health")
        print(f"Health check: {r.status_code}, {r.json()}")
    except Exception as e:
        print(f"Health check failed: {e}")

    print("\n--- TESTING ANALYZE ---")
    analyze_payload = {
        "subject": "URGENT BANK UPDATE",
        "content": "Your account has been suspended. Click here to verify now: http://verify-bank.xyz",
        "type": "email",
        "user_id": 1
    }
    try:
        r = requests.post(f"{BASE_URL}/analyze", json=analyze_payload)
        print(f"Analyze: {r.status_code}")
        print(json.dumps(r.json(), indent=2))
    except Exception as e:
        print(f"Analyze failed: {e}")

    print("\n--- TESTING DASHBOARD STATS ---")
    try:
        r = requests.get(f"{BASE_URL}/api/dashboard-stats")
        print(f"Dashboard Stats: {r.status_code}")
        print(json.dumps(r.json(), indent=2))
    except Exception as e:
        print(f"Dashboard Stats failed: {e}")

    print("\n--- TESTING REPORTS ---")
    try:
        r = requests.get(f"{BASE_URL}/api/reports")
        print(f"Reports: {r.status_code}")
        print(f"Total reports: {len(r.json())}")
    except Exception as e:
        print(f"Reports failed: {e}")

if __name__ == "__main__":
    test_endpoints()
