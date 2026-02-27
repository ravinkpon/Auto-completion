import os
import psycopg2
from dotenv import load_dotenv

# Load environment variables (like DATABASE_URL)
load_dotenv()

# Common words to test autocomplete
SUGGESTIONS_TO_ADD = [
    "hello",
    "hello world",
    "help",
    "helpful",
    "fastapi",
    "firebase",
    "frontend",
    "database",
    "postgres",
    "python",
    "typescript",
    "react",
    "tiptap",
    "test",
    "testing",
]

def seed_database():
    try:
        # Connect to the database
        conn = psycopg2.connect(os.getenv("DATABASE_URL"))
        cur = conn.cursor()

        print("Connected to database. Seeding data...")

        # Insert words, ignoring duplicates if they already exist
        for word in SUGGESTIONS_TO_ADD:
            cur.execute(
                "INSERT INTO suggestions (text) VALUES (%s) ON CONFLICT (text) DO NOTHING",
                (word,)
            )

        # Save changes and close
        conn.commit()
        cur.close()
        conn.close()

        print(f"Successfully added {len(SUGGESTIONS_TO_ADD)} words to the database!")

    except Exception as e:
        print(f"Error seeding database: {e}")

if __name__ == "__main__":
    seed_database()
