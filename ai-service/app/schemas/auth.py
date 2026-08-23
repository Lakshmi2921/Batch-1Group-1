"""
app/schemas/auth.py – Pydantic Schemas for Authentication APIs
"""

try:
    from pydantic import BaseModel, EmailStr
except ImportError:
    class BaseModel:
        pass
    EmailStr = str

from typing import Optional

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class LoginResponse(BaseModel):
    success: bool
    token: str
    user: dict
    message: Optional[str] = "Authentication successful"

class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: Optional[str] = "customer"

class RegisterResponse(BaseModel):
    success: bool
    message: str
    user_id: Optional[int] = None
