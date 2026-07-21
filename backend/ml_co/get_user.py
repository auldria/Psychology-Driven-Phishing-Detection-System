import sqlite3
import os

db_path = r'c:\Users\Acer\Downloads\phishing_mlcorefrmak - Copy\phishing_mlcore - Copy\backend\ml_co\phishnet.db'
if not os.path.exists(db_path):
    print("DB not found")
else:
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    user = conn.execute("SELECT * FROM users WHERE email = 'auldriyadcunha@gmail.com'").fetchone()
    if user:
        print(f"User Found: {user['name']}")
        print(f"Email: {user['email']}")
        print(f"Password: {user['password']}")
    else:
        print("User not found.")
    conn.close()
