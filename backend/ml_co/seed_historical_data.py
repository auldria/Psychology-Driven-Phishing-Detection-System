import sqlite3
import random
import json
from datetime import datetime, timedelta

def seed_data():
    conn = sqlite3.connect('phishnet.db')
    cursor = conn.cursor()
    
    # Get user_id if any users exist, otherwise default to 1
    cursor.execute("SELECT id FROM users LIMIT 1")
    user_row = cursor.fetchone()
    user_id = user_row[0] if user_row else 1
    
    verdicts = [
        ('Phishing', 'RED'), 
        ('Suspicious', 'AMBER'), 
        ('Safe', 'BLUE')
    ]
    
    attack_patterns = {
        'Phishing': [
            'Credential Harvesting', 'Spear Phishing', 'Spoofed Domain', 
            'Urgent Account Action', 'Fake Login Portal', 'Holographic Spoof',
            'CEO Fraud Simulation', 'Wire Transfer Trap', 'Tax Refund Scam'
        ],
        'Suspicious': [
            'Unusual TLD', 'Insecure Channel', 'Redirect Loop', 
            'Sensory Pressure', 'Unknown Origin', 'Mismatched SSL',
            'Suspicious Script Injection', 'Anomaly in Metadata', 'Obfuscated URL'
        ],
        'Safe': [
            'Standard Traffic', 'Verified Identity', 'Encrypted Payload', 
            'Authentic Source', 'Low Risk Score', 'Internal Protocol',
            'Known Whitelist', 'Validated Certificate', 'Static Asset Request'
        ]
    }
    
    scans_to_insert = []
    
    # Clear existing historical data to reset counts to a professional state
    print("Clearing historical records (Oct-Feb) for high-fidelity seeding...")
    cursor.execute("DELETE FROM scans WHERE timestamp < '2026-03-01'")
    
    # Target counts to reach exactly 500 total (including 62 real March scans)
    # Target seeded = 500 - 62 = 438
    monthly_stats = [
        # (Date, (Phish, Susp, Safe))
        (datetime(2025, 10, 15), (25, 15, 40)), # 80
        (datetime(2025, 11, 15), (25, 20, 40)), # 85
        (datetime(2025, 12, 20), (45, 30, 30)), # 105 (Holiday Spike)
        (datetime(2026, 1, 15),  (25, 18, 40)), # 83
        (datetime(2026, 2, 10),  (25, 20, 40))  # 85
    ]
    # Total = 80 + 85 + 105 + 83 + 85 = 438
    
    content_types = ['EMAIL', 'URL', 'SMS']
    
    for base_date, counts in monthly_stats:
        # i=0:Phish, i=1:Susp, i=2:Safe
        for i, count in enumerate(counts):
            v_name, _ = verdicts[i]
            for _ in range(count):
                offset_days = random.randint(-14, 14)
                hour = random.randint(0, 23)
                minute = random.randint(0, 59)
                second = random.randint(0, 59)
                
                target_dt = base_date + timedelta(days=offset_days)
                timestamp = target_dt.replace(hour=hour, minute=minute, second=second).strftime('%Y-%m-%d %H:%M:%S')
                
                risk_score = random.randint(75, 98) if v_name == 'Phishing' else \
                             random.randint(45, 74) if v_name == 'Suspicious' else \
                             random.randint(5, 44)
                
                conf = round(random.uniform(0.7, 0.99), 4)
                pattern = random.choice(attack_patterns[v_name])
                ctype = random.choice(content_types)
                
                details = {
                    "risk_score": risk_score,
                    "attack_pattern": pattern,
                    "radar_metrics": {
                        "urgency": random.randint(40, 95) if v_name != 'Safe' else random.randint(5, 30),
                        "fear": random.randint(30, 80) if v_name != 'Safe' else random.randint(0, 20),
                        "authority": random.randint(20, 90) if v_name != 'Safe' else random.randint(10, 40),
                        "technical_risk": random.randint(50, 98) if v_name != 'Safe' else random.randint(5, 25),
                        "behavioral_anomaly": random.randint(10, 70) if v_name != 'Safe' else random.randint(0, 15)
                    }
                }
                
                scans_to_insert.append((
                    user_id, timestamp, f"Legacy {ctype} Audit", "Psychology-driven historical baseline.",
                    v_name, risk_score, conf, 
                    random.randint(40, 95), random.randint(30, 90), random.randint(20, 85),
                    "System Admin", "Enterprise Intelligence", 
                    random.choice(['Russia', 'USA', 'China', 'Germany', 'Brazil']), 
                    json.dumps(details), ctype, pattern
                ))

    cursor.executemany('''
        INSERT INTO scans (
            user_id, timestamp, subject, body, verdict, risk_intensity, 
            confidence, psychology_score, technical_score, behavioral_score, 
            persona, source_type, country_origin, details, content_type, attack_pattern
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', scans_to_insert)
    
    conn.commit()
    print(f"Successfully scaled to {len(scans_to_insert)} historical records (Target Total: 500).")
    conn.close()

if __name__ == '__main__':
    seed_data()
