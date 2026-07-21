import os

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'psyshield-secret-key-2026'
    DATABASE = os.path.join(os.path.dirname(__file__), 'phishnet.db')
    MODEL_DIR = os.path.join(os.path.dirname(__file__), 'ml')
    DEBUG = True
    PORT = 5000
