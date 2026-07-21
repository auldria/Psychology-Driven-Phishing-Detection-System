import urllib.request
import json

def test_endpoint(url, method='GET', data=None):
    print(f"Testing {url} ...", end=" ")
    try:
        req = urllib.request.Request(url, method=method)
        if data:
            req.add_header('Content-Type', 'application/json')
            data = json.dumps(data).encode('utf-8')
        
        with urllib.request.urlopen(req, data=data) as response:
            status = response.getcode()
            body = response.read().decode('utf-8')
            print(f"SUCCESS ({status})")
            return json.loads(body)
    except Exception as e:
        print(f"FAILED: {e}")
        return None

if __name__ == "__main__":
    base = "http://127.0.0.1:5001"
    
    test_endpoint(f"{base}/api/health")
    test_endpoint(f"{base}/api/dashboard-stats")
    test_endpoint(f"{base}/api/reports")
    test_endpoint(f"{base}/api/system-logs")
    test_endpoint(f"{base}/api/risk-distribution")
    
    # Test Analyze
    payload = {
        "subject": "System Alert",
        "content": "Immediate action required for your account status.",
        "type": "email"
    }
    test_endpoint(f"{base}/analyze", method='POST', data=payload)
