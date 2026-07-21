import sqlite3

def clean_db():
    conn = sqlite3.connect('phishnet.db')
    cursor = conn.cursor()
    # Delete all seeded data (anything before March 2026)
    cursor.execute("DELETE FROM scans WHERE timestamp < '2026-03-01'")
    conn.commit()
    
    # Check remaining count
    cursor.execute("SELECT COUNT(*) FROM scans")
    count = cursor.fetchone()[0]
    print(f"Cleanup successful. Total authentic records remaining: {count}")
    
    # Also verify verdict distribution for the user
    cursor.execute("SELECT verdict, COUNT(*) FROM scans GROUP BY verdict")
    dist = cursor.fetchall()
    print("Authentic data distribution:")
    for v, c in dist:
        print(f" - {v}: {c}")
    
    conn.close()

if __name__ == '__main__':
    clean_db()
