import psycopg2
import os
from dotenv import load_dotenv

load_dotenv()

conn = psycopg2.connect(os.getenv("DATABASE_URL"))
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