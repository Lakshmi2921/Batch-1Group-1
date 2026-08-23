"""
tests/test_health.py – Pytest Integration Tests for Health Check Endpoints
Milestone 4 – ShopSense Analytics API
"""
import pytest

try:
    from fastapi.testclient import TestClient
    from app.main import app
    _CLIENT_OK = True
except ImportError:
    _CLIENT_OK = False


@pytest.fixture(scope="module")
def client():
    if not _CLIENT_OK:
        pytest.skip("FastAPI not installed")
    from fastapi.testclient import TestClient
    from app.main import app
    return TestClient(app)


def test_health_returns_200(client):
    """GET /health must return HTTP 200."""
    response = client.get("/health")
    assert response.status_code == 200


def test_health_status_healthy(client):
    """GET /health must report status = healthy."""
    response = client.get("/health")
    data = response.json()
    assert data.get("status") == "healthy"


def test_health_service_name(client):
    """GET /health must identify the service."""
    response = client.get("/health")
    data = response.json()
    assert "service" in data
    assert "ShopSense" in data["service"]


def test_health_database_returns_200(client):
    """GET /health/database must return HTTP 200."""
    response = client.get("/health/database")
    assert response.status_code == 200


def test_health_database_has_status(client):
    """GET /health/database response must include status field."""
    response = client.get("/health/database")
    data = response.json()
    assert "status" in data
    assert data["status"] in ("connected", "degraded", "disconnected")


def test_health_database_has_service(client):
    """GET /health/database response must include service field."""
    response = client.get("/health/database")
    data = response.json()
    assert "service" in data


def test_health_database_sql_field(client):
    """GET /health/database response includes sql_database field."""
    response = client.get("/health/database")
    data = response.json()
    assert "sql_database" in data


def test_health_database_mongo_field(client):
    """GET /health/database response includes mongo_database field."""
    response = client.get("/health/database")
    data = response.json()
    assert "mongo_database" in data


def test_api_prefix_health(client):
    """GET /api/health also returns healthy (mounted under /api prefix)."""
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data.get("status") == "healthy"


def test_root_endpoint(client):
    """GET / returns service info."""
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert "service" in data or "status" in data
