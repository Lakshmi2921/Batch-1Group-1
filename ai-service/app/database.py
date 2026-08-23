"""
app/database.py – Database Connection & Session Management for ShopSense Analytics API
Supports SQLAlchemy (PostgreSQL / SQLite) and PyMongo (MongoDB).
"""

import os
import logging
from app.config import settings

logger = logging.getLogger("shopsense.database")

try:
    from sqlalchemy import create_engine
    from sqlalchemy.ext.declarative import declarative_base
    from sqlalchemy.orm import sessionmaker
    
    db_url = settings.DATABASE_URL
    if db_url.startswith("postgresql"):
        try:
            engine = create_engine(db_url, pool_pre_ping=True, pool_size=10, max_overflow=20)
            with engine.connect() as conn:
                pass
            logger.info(f"✅ Connected to PostgreSQL database: {db_url.split('@')[-1]}")
        except Exception as e:
            logger.warning(f"⚠️ PostgreSQL connection failed ({e}). Falling back to SQLite database.")
            db_url = settings.SQLITE_URL
            engine = create_engine(db_url, connect_args={"check_same_thread": False})
    else:
        engine = create_engine(settings.SQLITE_URL, connect_args={"check_same_thread": False})

    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base = declarative_base()

except ImportError:
    class DummyEngine:
        def connect(self): return self
        def __enter__(self): return self
        def __exit__(self, *a): pass
    engine = DummyEngine()
    SessionLocal = lambda: None
    def declarative_base():
        class BaseDummy: pass
        return BaseDummy
    Base = declarative_base()

def get_db():
    """Dependency for obtaining SQLAlchemy database session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        if hasattr(db, "close"):
            db.close()

def check_sql_db_connection() -> bool:
    """Check if SQLAlchemy DB connection is active."""
    try:
        with engine.connect() as conn:
            return True
    except Exception as e:
        logger.error(f"SQL Database health check failed: {e}")
        return False

# ---------------------------------------------------------------------------
# PyMongo Connection Setup (MongoDB)
# ---------------------------------------------------------------------------
mongo_client = None
mongo_db = None

def get_mongo_db():
    """Returns PyMongo database instance if connected, otherwise None."""
    global mongo_client, mongo_db
    if mongo_db is not None:
        return mongo_db
    try:
        import pymongo
        mongo_uri = settings.MONGODB_URI
        mongo_client = pymongo.MongoClient(mongo_uri, serverSelectionTimeoutMS=2000)
        mongo_client.admin.command('ping')
        mongo_db = mongo_client.get_database()
        logger.info(f"✅ Connected to MongoDB: {mongo_uri}")
        return mongo_db
    except Exception as e:
        logger.warning(f"⚠️ MongoDB connection offline ({e}). Operations will use SQLite/SQLAlchemy or in-memory stores.")
        return None

def check_mongo_connection() -> bool:
    """Check MongoDB connectivity."""
    db = get_mongo_db()
    return db is not None
