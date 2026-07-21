import sqlite3
import os

db_path = os.path.join(os.getcwd(), 'phishnet.db')
try:
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*) as count FROM scans;")
    count = cursor.fetchone()['count']
    print(f"Total scans: {count}")
    
    cursor.execute("SELECT * FROM scans LIMIT 5;")
    rows = cursor.fetchall()
    for row in rows:
        print(dict(row))
    conn.close()
except Exception as e:
    print(f"DB Error: {e}")
