"""
app/routers/health.py – System & Database Health Check Endpoints
"""

try:
    from fastapi import APIRouter, Depends
    from sqlalchemy.orm import Session
except ImportError:
    class APIRouter:
        def __init__(self, **kwargs): pass
        def get(self, *args, **kwargs): return lambda f: f
    def Depends(x): return None
    class Session: pass

from app.database import get_db, check_sql_db_connection, check_mongo_connection

router = APIRouter(tags=["Health & Status"])

@router.get("/health")
def get_health():
    """
    GET /health – Service Health Check.
    Returns status and service name as required by Phase 1.
    """
    return {
        "status": "healthy",
        "service": "ShopSense Analytics API"
    }

@router.get("/health/database")
def get_health_database(db: Session = Depends(get_db)):
    """
    GET /health/database – Database Health Check.
    Verifies SQL and MongoDB connectivity.
    """
    sql_connected = check_sql_db_connection()
    mongo_connected = check_mongo_connection()

    db_status = "connected" if (sql_connected or mongo_connected) else "degraded"

    return {
        "status": db_status,
        "sql_database": "connected" if sql_connected else "disconnected",
        "mongo_database": "connected" if mongo_connected else "disconnected",
        "service": "ShopSense Analytics API"
    }
