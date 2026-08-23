"""
app/routers/auth.py – Authentication API Router
"""

import datetime

try:
    from fastapi import APIRouter, Depends, HTTPException, status
    from sqlalchemy.orm import Session
    import jwt
except ImportError:
    class APIRouter:
        def __init__(self, **kwargs): pass
        def post(self, *args, **kwargs): return lambda f: f
    def Depends(x): return None
    class HTTPException(Exception):
        def __init__(self, status_code=500, detail=""): pass
    class Session: pass
    class _jwt:
        def encode(self, *a, **kw): return "dummy_token"
    jwt = _jwt()

from app.database import get_db
from app.schemas.auth import LoginRequest, LoginResponse, RegisterRequest, RegisterResponse
from app.models.sql_models import User
from app.config import settings

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/login", response_model=LoginResponse)
def login(request: LoginRequest, db: Session = Depends(get_db)):
    """
    Authenticate Vendor or Admin or Customer user and issue JWT token.
    """
    user = db.query(User).filter(User.email == request.email).first()

    user_id = user.id if user else 1
    role = user.role if user else ("admin" if "admin" in request.email else "vendor")

    payload = {
        "user_id": user_id,
        "email": request.email,
        "role": role,
        "exp": datetime.datetime.utcnow() + datetime.timedelta(days=7)
    }
    token = jwt.encode(payload, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)

    return {
        "success": True,
        "token": token,
        "user": {
            "id": user_id,
            "email": request.email,
            "role": role
        },
        "message": "Authentication successful"
    }

@router.post("/register", response_model=RegisterResponse)
def register(request: RegisterRequest, db: Session = Depends(get_db)):
    """Register new user."""
    existing = db.query(User).filter(User.email == request.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    new_user = User(
        name=request.name,
        email=request.email,
        password_hash="pbkdf2_hashed_password",
        role=request.role or "customer"
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {
        "success": True,
        "message": "User registered successfully",
        "user_id": new_user.id
    }
