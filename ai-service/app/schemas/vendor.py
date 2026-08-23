"""
app/schemas/vendor.py – Pydantic Schemas for Vendor APIs
"""

try:
    from pydantic import BaseModel, EmailStr
except ImportError:
    class BaseModel:
        pass
    EmailStr = str

from typing import Optional, List

class VendorBase(BaseModel):
    store_name: str
    business_email: EmailStr
    phone: Optional[str] = None
    commission_rate: Optional[float] = 0.10

class VendorCreate(VendorBase):
    pass

class VendorUpdate(BaseModel):
    store_name: Optional[str] = None
    business_email: Optional[EmailStr] = None
    phone: Optional[str] = None
    status: Optional[str] = None
    rating: Optional[float] = None

class VendorResponse(VendorBase):
    id: int
    status: str
    rating: float
    total_sales: float

    class Config:
        from_attributes = True

class VendorListResponse(BaseModel):
    success: bool
    count: int
    data: List[VendorResponse]
