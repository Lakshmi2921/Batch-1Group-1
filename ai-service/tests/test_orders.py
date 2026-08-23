"""
tests/test_orders.py – Pytest Integration Tests for Order Endpoints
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


def test_orders_list_returns_200(client):
    """GET /api/orders must return HTTP 200."""
    response = client.get("/api/orders")
    assert response.status_code == 200


def test_orders_list_not_500(client):
    """GET /api/orders must not return 500."""
    response = client.get("/api/orders")
    assert response.status_code != 500


def test_orders_response_is_json(client):
    """GET /api/orders response is valid JSON."""
    response = client.get("/api/orders")
    assert response.headers.get("content-type", "").startswith("application/json")


def test_single_order_not_found(client):
    """GET /api/orders/{id} for invalid id returns 404/400 (not 500)."""
    response = client.get("/api/orders/nonexistent_order_test")
    assert response.status_code in (404, 400, 422)


def test_orders_stats_endpoint(client):
    """GET /api/orders/stats must respond (not 500)."""
    response = client.get("/api/orders/stats")
    assert response.status_code != 500
