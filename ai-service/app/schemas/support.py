"""
app/schemas/support.py & notification.py – Pydantic Schemas for Support & Notifications
"""

try:
    from pydantic import BaseModel
except ImportError:
    class BaseModel:
        pass

from typing import Optional, List
import datetime

class SupportTicketCreate(BaseModel):
    customer_id: Optional[int] = None
    subject: str
    category: Optional[str] = "General"
    priority: Optional[str] = "medium"

class SupportTicketResponse(BaseModel):
    id: int
    subject: str
    category: str
    priority: str
    status: str
    created_at: datetime.datetime

    class Config:
        from_attributes = True

class SupportTicketListResponse(BaseModel):
    success: bool
    count: int
    data: List[SupportTicketResponse]

class NotificationResponse(BaseModel):
    id: int
    title: str
    message: str
    type: str
    is_read: bool
    created_at: datetime.datetime

    class Config:
        from_attributes = True

class NotificationListResponse(BaseModel):
    success: bool
    count: int
    data: List[NotificationResponse]
