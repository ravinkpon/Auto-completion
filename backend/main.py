from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.routes import api_router

app = FastAPI(title="Autocomplete API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)

@app.get("/")
def read_root():
    return {"message": "backend server is up"}

@app.get("/health")
def health():
    return {"status": "ok"}