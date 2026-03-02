import psycopg2
import os
from dotenv import load_dotenv
import time

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

def wait_for_db(max_retries=6, delay=2):
    for i in range(max_retries):
        try:
            conn = psycopg2.connect(DATABASE_URL)
            print("Database connected.")
            return conn
        except psycopg2.OperationalError:
            print(f"Database not ready. Retrying... ({i+1}/{max_retries})")
            time.sleep(delay)
    raise Exception("Could not connect to database.")

def main():
    conn = wait_for_db()
    cur = conn.cursor()

    cur.execute("""
    CREATE TABLE IF NOT EXISTS suggestions (
        id SERIAL PRIMARY KEY,
        text VARCHAR(255) NOT NULL UNIQUE
    )
    """)

    conn.commit()
    cur.close()
    conn.close()
    print("Database initialized successfully.")

if __name__ == "__main__":
    main()