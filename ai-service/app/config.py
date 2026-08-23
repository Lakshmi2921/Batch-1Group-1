"""
app/config.py – Application Configuration Settings for ShopSense Analytics API
"""

import os

try:
    from pydantic_settings import BaseSettings
except ImportError:
    class BaseSettings:
        pass

class Settings:
    PROJECT_NAME: str = "ShopSense Analytics API"
    VERSION: str = "4.0.0"
    API_PREFIX: str = "/api"
    ENV: str = os.getenv("NODE_ENV", os.getenv("ENV", "development"))
    DEBUG: bool = ENV.lower() == "development"

    # Server Configuration
    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", "8000"))

    # Database Configuration
    DATABASE_URL: str = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/shopsense")
    SQLITE_URL: str = os.getenv("SQLITE_URL", "sqlite:///./shopsense.db")
    MONGODB_URI: str = os.getenv("MONGODB_URI", "mongodb://localhost:27017/shopsense")

    # JWT Configuration
    JWT_SECRET: str = os.getenv("JWT_SECRET", "shopsense_jwt_secret_key_2024_enterprise_grade")
    JWT_ALGORITHM: str = "HS256"

    # MLflow Configuration
    MLFLOW_TRACKING_URI: str = os.getenv("MLFLOW_TRACKING_URI", "file:./mlruns")
    MLFLOW_EXPERIMENT_NAME: str = "ShopSense_Analytics_Experiment"

settings = Settings()
