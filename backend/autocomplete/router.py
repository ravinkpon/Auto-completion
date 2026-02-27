from fastapi import APIRouter, Depends
from backend.auth.dependencies import verify_firebase_token
from db.crud import get_suggestions

router = APIRouter()

@router.get("/autocomplete")
def autocomplete(query: str, user=Depends(verify_firebase_token)):
    return get_suggestions(query)
