import sqlite3
import json
import os
from datetime import datetime

# Mimic the DB logic in analyze.py
def get_db_connection():
    db_path = os.path.join(os.path.dirname(__file__), 'phishnet.db')
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    return conn

def test_insert():
    user_id = 1
    subject = "TEST INSERT DIRECT"
    body = "Test body"
    verdict = "Phishing"
    final_score = 85.0
    ml_prob = 0.99
    psych_res = {"aggregate_score": 80}
    tech_res = {"score": 90}
    behave_res = {"score": 85}
    persona = {"name": "Test Persona"}
    content_type = "EMAIL"
    country = "USA"
    response = {"test": "data"}

    try:
        conn = get_db_connection()
        print(f"Connecting to: {os.path.join(os.getcwd(), 'phishnet.db')}")
        conn.execute('''
            INSERT INTO scans (
                user_id, timestamp, subject, body, verdict, 
                risk_intensity, confidence, psychology_score, 
                technical_score, behavioral_score, persona, 
                source_type, country_origin, details, content_type
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            user_id,
            datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            subject[:50] or "Intel Scan",
            body,
            verdict,
            int(final_score),
            ml_prob,
            psych_res["aggregate_score"],
            tech_res["score"],
            behave_res["score"],
            persona["name"],
            content_type.upper(),
            country,
            json.dumps(response),
            content_type.upper()
        ))
        conn.commit()
        print("Insert successful!")
        
        row = conn.execute("SELECT COUNT(*) FROM scans").fetchone()
        print(f"Total scans now: {row[0]}")
        
        conn.close()
    except Exception as e:
        print(f"Insert FAILED: {e}")

if __name__ == "__main__":
    test_insert()
