"""
tests/test_forecasting.py – Pytest Integration Tests for AI Forecasting Endpoints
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


def test_forecast_analytics_returns_200(client):
    """GET /api/analytics/forecast returns 200."""
    response = client.get("/api/analytics/forecast")
    assert response.status_code == 200


def test_forecast_success_flag(client):
    """Forecast response includes success=True."""
    response = client.get("/api/analytics/forecast")
    data = response.json()
    assert data.get("success") is True


def test_forecast_accuracy_present(client):
    """Forecast response includes accuracy_pct."""
    response = client.get("/api/analytics/forecast")
    data = response.json()
    assert "accuracy_pct" in data


def test_forecast_accuracy_meets_80_percent_target(client):
    """Forecast model must achieve >= 80% accuracy (Milestone 4 requirement)."""
    response = client.get("/api/analytics/forecast")
    data = response.json()
    accuracy = data.get("accuracy_pct", 0)
    assert accuracy >= 80.0, (
        f"FAIL: Forecast accuracy {accuracy}% < 80% Milestone 4 target"
    )


def test_validate_forecast_endpoint(client):
    """GET /api/ai/validate/forecast returns 200."""
    response = client.get("/api/ai/validate/forecast")
    assert response.status_code == 200


def test_validate_forecast_has_status(client):
    """Forecast validation includes PASS/FAIL status."""
    response = client.get("/api/ai/validate/forecast")
    data = response.json()
    assert "status" in data
    assert data["status"] in ("PASS", "FAIL")


def test_validate_forecast_passes(client):
    """Forecast validation must PASS (>= 80% accuracy)."""
    response = client.get("/api/ai/validate/forecast")
    data = response.json()
    assert data.get("status") == "PASS", (
        f"Forecast validation failed: {data.get('metrics', {})}"
    )
