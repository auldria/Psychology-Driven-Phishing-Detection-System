import sqlite3
import os

db_path = 'phishnet.db'

def check_schema():
    if not os.path.exists(db_path):
        print(f"Database {db_path} does not exist.")
        return

    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    try:
        cursor.execute("PRAGMA table_info(scans)")
        columns = [row[1] for row in cursor.fetchall()]
        print(f"Columns in 'scans' table: {columns}")
        
        if 'verdict' not in columns:
            print("Missing 'verdict' column. Attempting migration...")
            cursor.execute("ALTER TABLE scans ADD COLUMN verdict TEXT")
            print("Column 'verdict' added.")
        
        # Add other missing columns if any
        required_columns = [
            'psychology_score', 'technical_score', 'behavioral_score', 
            'persona', 'source_type', 'country_origin', 'details', 'content_type'
        ]
        for col in required_columns:
            if col not in columns:
                cursor.execute(f"ALTER TABLE scans ADD COLUMN {col} TEXT")
                print(f"Column '{col}' added.")
        
        conn.commit()
    except Exception as e:
        print(f"Error: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    check_schema()
