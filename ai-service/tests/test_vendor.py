"""
tests/test_vendor.py – Pytest Integration Tests for Vendor Endpoints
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


def test_vendor_list_endpoint_exists(client):
    """GET /api/vendors must respond (not 404)."""
    response = client.get("/api/vendors")
    assert response.status_code != 404


def test_vendor_list_returns_json(client):
    """GET /api/vendors returns valid JSON."""
    response = client.get("/api/vendors")
    assert response.headers.get("content-type", "").startswith("application/json")


def test_vendor_registration_endpoint(client):
    """POST /api/vendors/register must respond (not 404/500)."""
    response = client.post("/api/vendors/register", json={
        "name": "Test Vendor M4",
        "email": "testvendor_m4@shopsense.com",
        "password": "TestVendor@123",
        "businessName": "Test Business M4",
        "category": "Electronics"
    })
    # Accept: 200/201 = success, 400/409/422 = validation/duplicate
    assert response.status_code in (200, 201, 400, 409, 422), (
        f"Unexpected status: {response.status_code}"
    )


def test_vendor_endpoint_not_500(client):
    """GET /api/vendors must not return 500."""
    response = client.get("/api/vendors")
    assert response.status_code != 500


def test_vendor_single_endpoint(client):
    """GET /api/vendors/{id} for non-existent ID returns 404 (not 500)."""
    response = client.get("/api/vendors/nonexistent_vendor_id_test")
    assert response.status_code in (404, 400, 422)
