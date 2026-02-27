from fastapi import APIRouter
from backend.autocomplete.router import router as autocomplete_router

api_router = APIRouter()

# Include all sub-routers here
api_router.include_router(autocomplete_router, prefix="", tags=["Autocomplete"])
