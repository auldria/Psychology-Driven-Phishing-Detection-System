import sqlite3
import json

def check_db():
    conn = sqlite3.connect('phishnet.db')
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    print("--- TABLES ---")
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
    for table in cursor.fetchall():
        print(table['name'])
    
    print("\n--- USERS ---")
    cursor.execute("SELECT id, email, name FROM users")
    for user in cursor.fetchall():
        print(dict(user))
        
    print("\n--- SCANS ---")
    cursor.execute("SELECT id, user_id, timestamp, subject, verdict FROM scans")
    for scan in cursor.fetchall():
        print(dict(scan))
    
    conn.close()

if __name__ == "__main__":
    check_db()
