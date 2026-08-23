"""
app/schemas/order.py – Pydantic Schemas for Order APIs
"""

try:
    from pydantic import BaseModel
except ImportError:
    class BaseModel:
        pass

from typing import Optional, List
import datetime

class OrderItemSchema(BaseModel):
    product_id: int
    quantity: int
    unit_price: float

class OrderCreate(BaseModel):
    customer_id: int
    vendor_id: Optional[int] = 1
    items: List[OrderItemSchema]
    payment_method: Optional[str] = "Credit Card"
    shipping_region: Optional[str] = "North America"

class OrderResponse(BaseModel):
    id: int
    customer_id: Optional[int]
    vendor_id: Optional[int]
    total_amount: float
    platform_commission: float
    vendor_payout: float
    status: str
    order_date: datetime.datetime

    class Config:
        from_attributes = True

class OrderListResponse(BaseModel):
    success: bool
    count: int
    data: List[OrderResponse]
