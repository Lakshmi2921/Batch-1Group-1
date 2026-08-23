"""
tests/test_analytics.py – Pytest Integration Tests for Analytics Endpoints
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


# ── Revenue Analytics ─────────────────────────────────────────────────────────

def test_revenue_analytics_status(client):
    """GET /api/analytics/revenue returns 200."""
    response = client.get("/api/analytics/revenue")
    assert response.status_code == 200


def test_revenue_analytics_success_flag(client):
    """Revenue analytics response includes success=True."""
    response = client.get("/api/analytics/revenue")
    data = response.json()
    assert data.get("success") is True


def test_revenue_analytics_has_summary(client):
    """Revenue analytics response includes summary block."""
    response = client.get("/api/analytics/revenue")
    data = response.json()
    assert "summary" in data


def test_revenue_analytics_gmv_non_negative(client):
    """Revenue GMV must be >= 0 (not hardcoded negative)."""
    response = client.get("/api/analytics/revenue")
    data = response.json()
    gmv = data.get("summary", {}).get("gmv", 0)
    assert gmv >= 0


# ── Sales Analytics ───────────────────────────────────────────────────────────

def test_sales_analytics_status(client):
    """GET /api/analytics/sales returns 200."""
    response = client.get("/api/analytics/sales")
    assert response.status_code == 200


def test_sales_analytics_has_daily_trend(client):
    """Sales analytics includes daily_trend key."""
    response = client.get("/api/analytics/sales")
    data = response.json()
    assert data.get("success") is True
    assert "daily_trend" in data


# ── Vendor Analytics ──────────────────────────────────────────────────────────

def test_vendor_analytics_status(client):
    """GET /api/analytics/vendors returns 200."""
    response = client.get("/api/analytics/vendors")
    assert response.status_code == 200


def test_vendor_analytics_has_rankings(client):
    """Vendor analytics includes rankings key."""
    response = client.get("/api/analytics/vendors")
    data = response.json()
    assert data.get("success") is True
    assert "rankings" in data


# ── Customer Analytics ────────────────────────────────────────────────────────

def test_customer_analytics_status(client):
    """GET /api/analytics/customers returns 200."""
    response = client.get("/api/analytics/customers")
    assert response.status_code == 200


def test_customer_analytics_has_retention(client):
    """Customer analytics includes retention_rate_pct."""
    response = client.get("/api/analytics/customers")
    data = response.json()
    assert data.get("success") is True
    assert "retention_rate_pct" in data


def test_customer_analytics_retention_in_range(client):
    """Customer retention rate is between 0 and 100."""
    response = client.get("/api/analytics/customers")
    data = response.json()
    rate = data.get("retention_rate_pct", 0)
    assert 0 <= rate <= 100


# ── Inventory Analytics ───────────────────────────────────────────────────────

def test_inventory_analytics_status(client):
    """GET /api/analytics/inventory returns 200."""
    response = client.get("/api/analytics/inventory")
    assert response.status_code == 200


def test_inventory_analytics_has_low_stock(client):
    """Inventory analytics includes low_stock_count."""
    response = client.get("/api/analytics/inventory")
    data = response.json()
    assert data.get("success") is True
    assert "low_stock_count" in data


# ── Forecast Analytics ────────────────────────────────────────────────────────

def test_forecast_analytics_status(client):
    """GET /api/analytics/forecast returns 200."""
    response = client.get("/api/analytics/forecast")
    assert response.status_code == 200


def test_forecast_analytics_has_accuracy(client):
    """Forecast analytics includes accuracy_pct."""
    response = client.get("/api/analytics/forecast")
    data = response.json()
    assert data.get("success") is True
    assert "accuracy_pct" in data


def test_forecast_accuracy_meets_target(client):
    """Forecast accuracy must meet Milestone 4 target of >= 80%."""
    response = client.get("/api/analytics/forecast")
    data = response.json()
    accuracy = data.get("accuracy_pct", 0)
    assert accuracy >= 80.0, (
        f"Forecast accuracy {accuracy}% is below 80% target"
    )


# ── Recommendations ───────────────────────────────────────────────────────────

def test_recommendations_status(client):
    """GET /api/analytics/recommendations returns 200."""
    response = client.get("/api/analytics/recommendations")
    assert response.status_code == 200
