
import sqlite3
import os

# Database path
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATABASE_PATH = os.path.join(BASE_DIR, "medicine.db")


# Connect to SQLite database
def get_db_connection():
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


# Create database tables
def create_tables():

    conn = get_db_connection()
    cursor = conn.cursor()

    # Medicine details
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS medicines (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            dosage TEXT NOT NULL,
            frequency TEXT NOT NULL,
            start_date TEXT NOT NULL,
            end_date TEXT NOT NULL,
            instructions TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # Reminder schedules
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS schedules (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            medicine_id INTEGER NOT NULL,
            reminder_time TEXT NOT NULL,
            FOREIGN KEY (medicine_id)
            REFERENCES medicines(id) ON DELETE CASCADE
        )
    """)

    # Medicine history
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            medicine_id INTEGER NOT NULL,
            taken_date TEXT NOT NULL,
            taken_time TEXT NOT NULL,
            status TEXT NOT NULL,
            snoozed_until TEXT DEFAULT NULL,
            FOREIGN KEY (medicine_id)
            REFERENCES medicines(id) ON DELETE CASCADE
        )
    """)

    # Migrate existing databases
    columns = [
        row["name"]
        for row in cursor.execute(
            "PRAGMA table_info(history)"
        ).fetchall()
    ]

    if "snoozed_until" not in columns:
        cursor.execute("""
            ALTER TABLE history
            ADD COLUMN snoozed_until TEXT DEFAULT NULL
        """)

    conn.commit()
    conn.close()

    print("Database tables created successfully!")


if __name__ == "__main__":
    create_tables()
