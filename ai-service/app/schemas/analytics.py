"""
app/schemas/analytics.py – Pydantic Schemas for Analytics APIs
"""

try:
    from pydantic import BaseModel
except ImportError:
    class BaseModel:
        pass

from typing import List, Dict, Any, Optional

class RevenueAnalyticsResponse(BaseModel):
    success: bool
    summary: Dict[str, Any]
    regional_breakdown: List[Dict[str, Any]]
    category_breakdown: List[Dict[str, Any]]

class SalesAnalyticsResponse(BaseModel):
    success: bool
    total_sales: float
    total_orders: int
    daily_trend: List[Dict[str, Any]]

class VendorAnalyticsResponse(BaseModel):
    success: bool
    vendors_count: int
    rankings: List[Dict[str, Any]]

class CustomerAnalyticsResponse(BaseModel):
    success: bool
    total_customers: int
    active_customers: int
    retention_rate_pct: float
    avg_lifetime_value: float
    churn_probability_avg: float

class InventoryAnalyticsResponse(BaseModel):
    success: bool
    total_items: int
    low_stock_count: int
    turnover_rate: float
