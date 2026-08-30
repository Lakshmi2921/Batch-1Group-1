"""
app/main.py - ShopSense Multi-Vendor E-Commerce Analytics FastAPI Microservice
Enterprise-Grade Production Entry Point for Milestone 4
"""

import os
import logging
from pathlib import Path
from contextlib import asynccontextmanager
try:
    from fastapi import FastAPI, Request  # type: ignore # pyright: ignore
    from fastapi.middleware.cors import CORSMiddleware  # type: ignore # pyright: ignore
    from fastapi.responses import JSONResponse, HTMLResponse, FileResponse  # type: ignore # pyright: ignore
    from fastapi.staticfiles import StaticFiles  # type: ignore # pyright: ignore
except (ImportError, ModuleNotFoundError):
    class FastAPI:
        def __init__(self, **kwargs): pass
        def add_middleware(self, *a, **kw): pass
        def exception_handler(self, *a, **kw): return lambda f: f
        def include_router(self, *a, **kw): pass
        def get(self, *a, **kw): return lambda f: f
    class Request: pass
    class CORSMiddleware: pass
    class JSONResponse:
        def __init__(self, *a, **kw): pass

from app.config import settings
from app.database import engine, Base, SessionLocal, get_mongo_db, check_sql_db_connection, check_mongo_connection
from app.services.db_service import init_db_seed

# Import APIRouters
from app.routers import (
    health, auth, vendor, product, inventory, order, analytics, mlflow_routes, support, notification, ai_validation
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("shopsense.main")

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application Startup and Shutdown Lifecycle Handler."""
    logger.info("🚀 Starting ShopSense FastAPI Analytics Microservice...")

    # Initialize SQL database schema
    try:
        Base.metadata.create_all(bind=engine)
        db = SessionLocal()
        init_db_seed(db)
        db.close()
        logger.info("✅ Database schema & seed data initialized successfully.")
    except Exception as e:
        logger.warning(f"⚠️ Database auto-initialization warning: {e}")

    # Check MongoDB
    mongo_db = get_mongo_db()
    if mongo_db is not None:
        logger.info("✅ MongoDB client connected.")

    yield

    logger.info("🛑 Shutting down ShopSense Analytics API Service...")

app = FastAPI(
    title="ShopSense Analytics API",
    description="Enterprise Multi-Vendor E-Commerce Analytics, AI Forecasting, Customer Segmentation & ML Microservice",
    version="4.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    lifespan=lifespan
)

# Global CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global Exception Handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled Exception on {request.url}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"success": False, "message": f"Internal Server Error: {str(exc)}"}
    )

# ---------------------------------------------------------------------------
# Mount Routers under both /api prefix and root level for complete API support
# ---------------------------------------------------------------------------
app.include_router(health.router)
app.include_router(auth.router)
app.include_router(vendor.router)
app.include_router(product.router)
app.include_router(inventory.router)
app.include_router(order.router)
app.include_router(analytics.router)
app.include_router(mlflow_routes.router)
app.include_router(support.router)
app.include_router(notification.router)
app.include_router(ai_validation.router)

# Also mount under /api prefix for /api/... endpoints
app.include_router(health.router, prefix="/api")
app.include_router(auth.router, prefix="/api")
app.include_router(vendor.router, prefix="/api")
app.include_router(product.router, prefix="/api")
app.include_router(inventory.router, prefix="/api")
app.include_router(order.router, prefix="/api")
app.include_router(analytics.router, prefix="/api")
app.include_router(mlflow_routes.router, prefix="/api")
app.include_router(support.router, prefix="/api")
app.include_router(notification.router, prefix="/api")
app.include_router(ai_validation.router, prefix="/api")

@app.get("/")
def root():
    return {
        "service": "ShopSense Analytics API",
        "version": "4.0.0",
        "status": "online",
        "milestone": "Milestone 4 - Optimization, Testing & Finalization",
        "documentation": "/docs",
        "bi_dashboard": "/bi",
        "main_dashboard": "/dashboard",
        "health_check": "/health",
        "database_health": "/health/database"
    }

# ─── HTML Dashboard Routes ─────────────────────────────────────────────────────
_ROOT = Path(__file__).parent.parent.parent  # milestone 2 root

@app.get("/launcher", response_class=HTMLResponse)
@app.get("/launcher.html", response_class=HTMLResponse)
def serve_launcher_dashboard():
    """Serve the Service Launcher Control Tower HTML file."""
    launcher_path = _ROOT / "launcher.html"
    if launcher_path.exists():
        return HTMLResponse(content=launcher_path.read_text(encoding="utf-8"))
    return HTMLResponse(content="<h1>Launcher not found</h1>", status_code=404)

@app.get("/bi", response_class=HTMLResponse)
def serve_bi_dashboard():
    """Serve the Executive BI Dashboard HTML file."""
    bi_path = _ROOT / "bi_dashboard.html"
    if bi_path.exists():
        return HTMLResponse(content=bi_path.read_text(encoding="utf-8"))
    return HTMLResponse(content="<h1>BI Dashboard not found</h1>", status_code=404)

@app.get("/dashboard", response_class=HTMLResponse)
def serve_main_dashboard():
    """Serve the main ShopSense platform HTML file."""
    main_path = _ROOT / "index.html"
    if main_path.exists():
        return HTMLResponse(content=main_path.read_text(encoding="utf-8"))
    return HTMLResponse(content="<h1>Dashboard not found</h1>", status_code=404)

if __name__ == "__main__":
    import uvicorn  # type: ignore # pyright: ignore
    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=settings.DEBUG)
