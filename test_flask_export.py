from flask import Flask
import sys
sys.path.insert(0, 'backend/ml_co')
sys.path.insert(0, 'backend/ml_co/routes')
from routes.reports import reports_bp

app = Flask(__name__)
app.register_blueprint(reports_bp)

def run():
    client = app.test_client()
    response = client.get('/api/reports/export/pdf')
    print("Status code:", response.status_code)
    if response.status_code != 200:
        print("Error data:", response.data)
    else:
        print("Success! PDF size:", len(response.data))

if __name__ == '__main__':
    run()
