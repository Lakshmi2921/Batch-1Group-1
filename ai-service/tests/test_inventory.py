"""
tests/test_inventory.py – Pytest Integration Tests for Inventory Endpoints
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


def test_inventory_list_returns_200(client):
    """GET /api/inventory must return HTTP 200."""
    response = client.get("/api/inventory")
    assert response.status_code == 200


def test_inventory_list_not_500(client):
    """GET /api/inventory must not return 500."""
    response = client.get("/api/inventory")
    assert response.status_code != 500


def test_inventory_response_is_json(client):
    """GET /api/inventory response is valid JSON."""
    response = client.get("/api/inventory")
    assert response.headers.get("content-type", "").startswith("application/json")


def test_inventory_alerts_endpoint(client):
    """GET /api/inventory/alerts must respond (not 404/500)."""
    response = client.get("/api/inventory/alerts")
    assert response.status_code not in (404, 500)


def test_inventory_low_stock_endpoint(client):
    """GET /api/inventory/low-stock must respond (not 500)."""
    response = client.get("/api/inventory/low-stock")
    assert response.status_code != 500
