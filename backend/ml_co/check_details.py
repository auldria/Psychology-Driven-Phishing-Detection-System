import sqlite3
import os

db_path = os.path.join(os.getcwd(), 'phishnet.db')
try:
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT id, details FROM scans ORDER BY id DESC LIMIT 10;")
    rows = cursor.fetchall()
    for row in rows:
        print(f"ID: {row['id']}, Details length: {len(row['details']) if row['details'] else 'NULL'}")
        if row['details']:
            print(f"Details start: {row['details'][:50]}...")
    conn.close()
except Exception as e:
    print(f"DB Error: {e}")
