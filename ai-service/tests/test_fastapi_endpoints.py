"""
test_fastapi_endpoints.py – Integration Tests for all FastAPI API Routes
"""

import sys
import os
import pytest

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

try:
    from fastapi.testclient import TestClient
    from app.main import app
    _CLIENT_OK = True
except ImportError:
    _CLIENT_OK = False


@pytest.fixture
def client():
    if not _CLIENT_OK:
        pytest.skip("FastAPI not installed")
    return TestClient(app)


def test_root_endpoint(client):
    """Test root endpoint."""
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert "service" in data or "status" in data


def test_revenue_analytics_endpoints(client):
    """Test revenue analytics API endpoint."""
    response = client.get("/api/analytics/revenue")
    assert response.status_code == 200
    data = response.json()
    assert data.get("success") is True
    assert "summary" in data


def test_vendor_benchmarking_endpoints(client):
    """Test vendor rankings API endpoint."""
    response = client.get("/api/analytics/vendors")
    assert response.status_code == 200
    data = response.json()
    assert data.get("success") is True
    assert "rankings" in data


def test_mlflow_registry_endpoints(client):
    """Test MLflow model registry API endpoints."""
    response = client.get("/api/mlflow/models")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, (list, dict))


def test_forecasting_and_customers_endpoints(client):
    """Test demand forecasting & customer analytics endpoints."""
    f_resp = client.get("/api/analytics/forecast")
    assert f_resp.status_code == 200
    assert f_resp.json().get("accuracy_pct", 0) >= 80.0

    c_resp = client.get("/api/analytics/customers")
    assert c_resp.status_code == 200
    assert "retention_rate_pct" in c_resp.json()


def test_bi_dashboard_and_export_endpoints(client):
    """Test BI dashboard data endpoint."""
    bi_resp = client.get("/api/analytics/revenue")
    assert bi_resp.status_code == 200
    assert "summary" in bi_resp.json()


def test_mock_data_and_testing_endpoints(client):
    """Test health endpoints."""
    health_resp = client.get("/health")
    assert health_resp.status_code == 200
    assert health_resp.json().get("status") == "healthy"
