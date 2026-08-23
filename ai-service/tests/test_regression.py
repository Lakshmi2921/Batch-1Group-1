"""
tests/test_regression.py – Regression Tests for ShopSense Analytics API
Milestone 4 – Ensures core behavior has not regressed across releases

Regression tests guard against:
  - Previously passing endpoints returning errors
  - JSON shape contracts breaking  
  - Business metric thresholds violating requirements
  - Auth contract changes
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


# ── Core API Contract Regression ─────────────────────────────────────────────

def test_regression_health_contract(client):
    """REG-001: Health endpoint contract must not regress."""
    resp = client.get("/health")
    assert resp.status_code == 200
    data = resp.json()
    required_keys = {"status", "service"}
    assert required_keys.issubset(set(data.keys())), (
        f"REG-001 FAIL: Missing keys {required_keys - set(data.keys())}"
    )


def test_regression_revenue_analytics_contract(client):
    """REG-002: Revenue analytics JSON contract must not regress."""
    resp = client.get("/api/analytics/revenue")
    assert resp.status_code == 200
    data = resp.json()
    assert "success" in data, "REG-002: 'success' key missing"
    assert "summary" in data, "REG-002: 'summary' key missing"
    assert data["success"] is True, "REG-002: success is not True"


def test_regression_sales_analytics_contract(client):
    """REG-003: Sales analytics JSON contract must not regress."""
    resp = client.get("/api/analytics/sales")
    assert resp.status_code == 200
    data = resp.json()
    assert "success" in data
    assert data["success"] is True
    assert "daily_trend" in data, "REG-003: 'daily_trend' key missing"


def test_regression_vendor_analytics_contract(client):
    """REG-004: Vendor analytics JSON contract must not regress."""
    resp = client.get("/api/analytics/vendors")
    assert resp.status_code == 200
    data = resp.json()
    assert "success" in data
    assert data["success"] is True
    assert "rankings" in data, "REG-004: 'rankings' key missing"


def test_regression_customer_analytics_contract(client):
    """REG-005: Customer analytics JSON contract must not regress."""
    resp = client.get("/api/analytics/customers")
    assert resp.status_code == 200
    data = resp.json()
    assert "success" in data
    assert data["success"] is True
    assert "retention_rate_pct" in data, "REG-005: 'retention_rate_pct' missing"
    assert "segment_distribution" in data, "REG-005: 'segment_distribution' missing"


def test_regression_inventory_analytics_contract(client):
    """REG-006: Inventory analytics JSON contract must not regress."""
    resp = client.get("/api/analytics/inventory")
    assert resp.status_code == 200
    data = resp.json()
    assert "success" in data
    assert data["success"] is True
    assert "low_stock_count" in data, "REG-006: 'low_stock_count' missing"


def test_regression_forecast_analytics_contract(client):
    """REG-007: Forecast analytics JSON contract must not regress."""
    resp = client.get("/api/analytics/forecast")
    assert resp.status_code == 200
    data = resp.json()
    assert "success" in data
    assert data["success"] is True
    assert "accuracy_pct" in data, "REG-007: 'accuracy_pct' missing"


# ── Business Metric Threshold Regression ─────────────────────────────────────

def test_regression_forecast_accuracy_threshold(client):
    """REG-008: Forecast accuracy must remain >= 80%."""
    resp = client.get("/api/analytics/forecast")
    data = resp.json()
    acc = data.get("accuracy_pct", 0)
    assert acc >= 80.0, f"REG-008 REGRESSION: accuracy dropped to {acc}% (< 80%)"


def test_regression_validate_forecast_pass(client):
    """REG-009: Forecast validation must remain PASS."""
    resp = client.get("/api/ai/validate/forecast")
    assert resp.status_code == 200
    assert resp.json().get("status") == "PASS", "REG-009 REGRESSION: forecast validation failed"


def test_regression_validate_segmentation_pass(client):
    """REG-010: Segmentation validation must remain PASS."""
    resp = client.get("/api/ai/validate/segmentation")
    assert resp.status_code == 200
    assert resp.json().get("status") == "PASS", "REG-010 REGRESSION: segmentation validation failed"


def test_regression_validate_recommendation_pass(client):
    """REG-011: Recommendation validation must remain PASS."""
    resp = client.get("/api/ai/validate/recommendation")
    assert resp.status_code == 200
    assert resp.json().get("status") == "PASS", "REG-011 REGRESSION: recommendation validation failed"


def test_regression_customer_retention_valid(client):
    """REG-012: Customer retention rate must be a valid percentage (0-100)."""
    resp = client.get("/api/analytics/customers")
    data = resp.json()
    rate = data.get("retention_rate_pct", -1)
    assert 0 <= rate <= 100, f"REG-012 REGRESSION: retention_rate_pct={rate} out of range"


# ── HTTP Status Code Regression ───────────────────────────────────────────────

@pytest.mark.parametrize("endpoint", [
    "/health",
    "/health/database",
    "/api/analytics/revenue",
    "/api/analytics/sales",
    "/api/analytics/vendors",
    "/api/analytics/customers",
    "/api/analytics/inventory",
    "/api/analytics/forecast",
    "/api/analytics/recommendations",
    "/api/ai/validate/forecast",
    "/api/ai/validate/segmentation",
    "/api/ai/validate/recommendation",
])
def test_regression_all_core_endpoints_not_500(client, endpoint):
    """REG-013: All core endpoints must not return 500 Internal Server Error."""
    resp = client.get(endpoint)
    assert resp.status_code != 500, (
        f"REG-013 REGRESSION: {endpoint} returned 500"
    )


# ── MLflow Registry Regression ────────────────────────────────────────────────

def test_regression_mlflow_experiments(client):
    """REG-014: MLflow experiments endpoint must not return 500."""
    resp = client.get("/api/mlflow/experiments")
    assert resp.status_code != 500, "REG-014: /api/mlflow/experiments returned 500"


def test_regression_mlflow_models(client):
    """REG-015: MLflow models endpoint must not return 500."""
    resp = client.get("/api/mlflow/models")
    assert resp.status_code != 500, "REG-015: /api/mlflow/models returned 500"
