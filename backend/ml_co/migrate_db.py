import sqlite3

def migrate():
    conn = sqlite3.connect('phishnet.db')
    cursor = conn.cursor()
    try:
        cursor.execute('ALTER TABLE scans ADD COLUMN attack_pattern TEXT')
        conn.commit()
        print("Column 'attack_pattern' added successfully.")
    except sqlite3.OperationalError as e:
        if "duplicate column name" in str(e).lower():
            print("Column 'attack_pattern' already exists.")
        else:
            print(f"Operational Error: {e}")
    except Exception as e:
        print(f"Error: {e}")
    finally:
        conn.close()

if __name__ == '__main__':
    migrate()
