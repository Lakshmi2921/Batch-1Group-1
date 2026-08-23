"""
app/routers/notification.py – Notifications API Router
"""

try:
    from fastapi import APIRouter, Depends
    from sqlalchemy.orm import Session
except ImportError:
    class APIRouter:
        def __init__(self, **kwargs): pass
        def get(self, *a, **kw): return lambda f: f
    def Depends(x): return None
    class Session: pass
from app.database import get_db
from app.schemas.support import NotificationListResponse
from app.models.sql_models import Notification
from app.services.db_service import init_db_seed

router = APIRouter(prefix="/notifications", tags=["Notifications"])

@router.get("", response_model=NotificationListResponse)
@router.get("/", response_model=NotificationListResponse)
def get_notifications(db: Session = Depends(get_db)):
    """
    GET /api/notifications: Retrieve user system notifications.
    """
    init_db_seed(db)
    notifications = db.query(Notification).all()
    return {
        "success": True,
        "count": len(notifications),
        "data": notifications
    }
