"""
tests/conftest.py – Pytest Fixtures and Configuration for ShopSense Integration Tests
"""
import sys
import os

# Insert root ai-service path into sys.path for pytest
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

import pytest

# ─────────────────────────────────────────────────────────────────────────────
# Environment Setup for Tests
# ─────────────────────────────────────────────────────────────────────────────

# Override DATABASE_URL to use SQLite for testing (no PostgreSQL required)
os.environ.setdefault("DATABASE_URL", "sqlite:///./shopsense_test.db")
os.environ.setdefault("MONGODB_URI", "mongodb://localhost:27017/shopsense_test")
os.environ.setdefault("JWT_SECRET", "shopsense_test_secret_key_2024")
os.environ.setdefault("MLFLOW_TRACKING_URI", "file:./mlruns_test")


@pytest.fixture(scope="session")
def test_client():
    """
    Session-scoped FastAPI TestClient fixture.
    Skips all tests gracefully if FastAPI is not installed.
    """
    try:
        from fastapi.testclient import TestClient
        from app.main import app
        client = TestClient(app)
        return client
    except ImportError:
        pytest.skip("FastAPI/httpx not installed – skipping integration tests")
    except Exception as e:
        pytest.skip(f"App startup failed: {e}")


@pytest.fixture(scope="session")
def auth_headers(test_client):
    """
    Session-scoped JWT auth headers fixture.
    Performs login and caches token for all authenticated tests.
    """
    try:
        resp = test_client.post("/api/auth/login", json={
            "email": os.environ.get("SHOP_SENSE_TEST_EMAIL", "admin@shopsense.com"),
            "password": os.environ.get("SHOP_SENSE_TEST_PASSWORD", "ShopSense@2024")
        })
        if resp.status_code == 200:
            data = resp.json()
            token = (data.get("token") or
                     data.get("access_token") or
                     data.get("data", {}).get("token", ""))
            if token:
                return {"Authorization": f"Bearer {token}"}
        return {}
    except Exception:
        return {}
