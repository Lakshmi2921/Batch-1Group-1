"""
app/schemas/inventory.py – Pydantic Schemas for Inventory APIs
"""

try:
    from pydantic import BaseModel
except ImportError:
    class BaseModel:
        pass

from typing import Optional, List

class InventoryItem(BaseModel):
    product_id: int
    product_name: str
    sku: str
    warehouse_location: str
    current_stock: int
    reserved_stock: int
    safety_stock: int
    reorder_point: int
    turnover_rate: float

class InventoryListResponse(BaseModel):
    success: bool
    count: int
    data: List[InventoryItem]

class InventoryForecastResponse(BaseModel):
    success: bool
    product_id: int
    predicted_stock: int
    safety_stock: int
    reorder_point: int
    inventory_risk_score: float
    confidence_level: float
