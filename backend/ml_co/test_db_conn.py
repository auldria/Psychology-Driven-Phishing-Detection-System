import sqlite3
import os

db_path = os.path.join(os.getcwd(), 'phishnet.db')
try:
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
    tables = cursor.fetchall()
    print(f"Connected to {db_path}")
    print(f"Tables: {[t[0] for t in tables]}")
    conn.close()
except Exception as e:
    print(f"DB Error: {e}")
