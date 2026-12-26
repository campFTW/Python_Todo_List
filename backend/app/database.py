from pathlib import Path
import sqlite3

BASE_DIR = Path(__file__).resolve().parent.parent

INSTANCE_DIR = BASE_DIR / "instance"

DATABASE_PATH = INSTANCE_DIR / "todo.db"


def get_connection():

    INSTANCE_DIR.mkdir(parents=True, exist_ok=True)

    connection = sqlite3.connect(DATABASE_PATH)

    connection.row_factory = sqlite3.Row

    return connection


def initialize_database():
    connection = get_connection()
    
    try :
        connection.execute("""
                        CREATE TABLE IF NOT EXISTS tasks (
                           id INTEGER PRIMARY KEY AUTOINCREMENT , 
                           title TEXT NOT NULL ,
                           description TEXT ,
                           priority TEXT NOT NULL DEFAULT 'medium'
                               CHECK (priority IN ('low', 'medium', 'high')),
                           due_date TEXT ,  
                           is_completed INTEGER NOT NULL DEFAULT 0
                               CHECK (is_completed IN (0, 1)),
                           created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                           updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
                           )
                           """)
        connection.commit()
        
    finally :
        connection.close()
        