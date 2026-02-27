import firebase_admin
from fastapi import Header, HTTPException
from firebase_admin import credentials, auth
import os

# Initialize Firebase Admin SDK (if not already initialized)
try:
    firebase_admin.get_app()
except ValueError:
    secrets_path = os.getenv("FIREBASE_CREDENTIALS_PATH")
    
    if not secrets_path or not os.path.exists(secrets_path):
        error_msg = f"ERROR: Firebase credentials file not found at '{secrets_path}'. Please check your .env file."
        print(error_msg)
        raise FileNotFoundError(error_msg)
        
    cred = credentials.Certificate(secrets_path)
    firebase_admin.initialize_app(cred)

async def verify_firebase_token(authorization: str = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Unauthorized")

    token = authorization.split("Bearer ")[1]
    return auth.verify_id_token(token)
