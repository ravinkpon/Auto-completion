import subprocess
import sys
import uvicorn

def init_db():
    print("Initializing database...")
    subprocess.run(
        [sys.executable, "db/migrations/init_db.py"],
        check=True
    )

    print("Seeding database...")
    subprocess.run(
        [sys.executable, "db/migrations/seed_db.py"],
        check=True
    )

    print("Database ready.")

def start_server():
    uvicorn.run(
        "backend.main:app",
        host="0.0.0.0",
        port=8000,
        reload=False,
    )

def main():
    init_db()          # 👈 runs FIRST
    start_server()     # 👈 runs only if DB succeeded

if __name__ == "__main__":
    main()