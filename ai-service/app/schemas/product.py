"""
app/schemas/product.py – Pydantic Schemas for Product APIs
"""

try:
    from pydantic import BaseModel
except ImportError:
    class BaseModel:
        pass

from typing import Optional, List

class ProductBase(BaseModel):
    name: str
    description: Optional[str] = None
    category: str
    brand: Optional[str] = None
    sku: str
    price: float
    cost_price: Optional[float] = 0.0
    stock: int = 0
    vendor_id: Optional[int] = None

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    brand: Optional[str] = None
    price: Optional[float] = None
    cost_price: Optional[float] = None
    stock: Optional[int] = None
    status: Optional[str] = None

class ProductResponse(ProductBase):
    id: int
    status: str
    sales_count: int
    rating: float

    class Config:
        from_attributes = True

class ProductListResponse(BaseModel):
    success: bool
    count: int
    data: List[ProductResponse]
