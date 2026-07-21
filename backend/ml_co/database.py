import sqlite3
import os
from psyshield_config import Config

def get_db_connection():
    conn = sqlite3.connect(Config.DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Scans/Reports table (Comprehensive schema as per prompt)
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS scans (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        subject TEXT,
        body TEXT,
        verdict TEXT,
        risk_intensity INTEGER,
        confidence REAL,
        psychology_score INTEGER,
        technical_score INTEGER,
        behavioral_score INTEGER,
        persona TEXT,
        source_type TEXT,
        country_origin TEXT,
        details TEXT,
        content_type TEXT,
        attack_pattern TEXT
    )
    ''')
    
    # Users table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT NOT NULL,
        name TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
    ''')

    # User Awareness table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS user_awareness (
        user_id INTEGER PRIMARY KEY,
        awareness_score INTEGER DEFAULT 70,
        click_count INTEGER DEFAULT 0,
        total_simulations INTEGER DEFAULT 0,
        last_updated DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id)
    )
    ''')

    # Training Modules table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS training_modules (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        type TEXT NOT NULL,
        description TEXT
    )
    ''')

    # User Training progress table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS user_training (
        user_id INTEGER,
        module_id INTEGER,
        completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (user_id, module_id),
        FOREIGN KEY (user_id) REFERENCES users (id),
        FOREIGN KEY (module_id) REFERENCES training_modules (id)
    )
    ''')

    # Seed default training modules
    default_modules = [
        ('Spotting Semantic Urgency', 'THEORY', 'Learn how attackers use psychological pressure.'),
        ('Deconstructing Spoofed TLDs', 'INTERACTIVE', 'Identify fake domains and top-level domain spoofing.'),
        ('Phish-Box War Game', 'SIMULATION', 'Active simulation of phishing scenarios.'),
        ('Reporting Protocols', 'POLICY', 'Internal policies for reporting threats.')
    ]
    
    for title, m_type, desc in default_modules:
        cursor.execute('SELECT id FROM training_modules WHERE title = ?', (title,))
        if not cursor.fetchone():
            cursor.execute('INSERT INTO training_modules (title, type, description) VALUES (?, ?, ?)', (title, m_type, desc))

    # Geographic Sources table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS geographic_sources (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        country TEXT UNIQUE NOT NULL,
        attack_count INTEGER DEFAULT 0
    )
    ''')

    # Mock users for demo
    mock_users = [
        ("admin@phishintel.io", "admin123", "admin", "System Administrator"),
        ("op@phishintel.io", "operator123", "operator", "Threat Analyst")
    ]
    
    for email, pwd, role, name in mock_users:
        cursor.execute('SELECT id FROM users WHERE email = ?', (email,))
        if not cursor.fetchone():
            cursor.execute('INSERT INTO users (email, password, role, name) VALUES (?, ?, ?, ?)',
                        (email, pwd, role, name))
    
    conn.commit()
    conn.close()
