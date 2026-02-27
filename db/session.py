import os
import psycopg2

def get_db():
    return psycopg2.connect(os.getenv("DATABASE_URL"))
