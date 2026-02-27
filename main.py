import sys
import subprocess
import uvicorn
from dotenv import load_dotenv

load_dotenv()

def run_backend():
    print("Starting backend server...")
    uvicorn.run("backend.main:app", host="127.0.0.1", port=8000, reload=True)

def run_db():
    print("Initializing database...")
    subprocess.run([sys.executable, "db/migrations/init_db.py"], check=True)
    print("Seeding database...")
    subprocess.run([sys.executable, "db/migrations/seed_db.py"], check=True)
    print("Database setup complete.")

def main():
    if len(sys.argv) < 2:
        print("Usage: uv run main.py [backend|db]")
        sys.exit(1)
        
    command = sys.argv[1]
    
    if command == "backend":
        run_backend()
    elif command == "db":
        run_db()
    else:
        print(f"Unknown command: {command}")
        print("Available commands: backend, db")
        sys.exit(1)

if __name__ == "__main__":
    main()
