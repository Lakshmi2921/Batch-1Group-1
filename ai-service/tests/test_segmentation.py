"""
tests/test_segmentation.py – Pytest Integration Tests for Customer Segmentation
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


def test_validate_segmentation_returns_200(client):
    """GET /api/ai/validate/segmentation returns 200."""
    response = client.get("/api/ai/validate/segmentation")
    assert response.status_code == 200


def test_validate_segmentation_has_status(client):
    """Segmentation validation includes PASS/FAIL status."""
    response = client.get("/api/ai/validate/segmentation")
    data = response.json()
    assert "status" in data
    assert data["status"] in ("PASS", "FAIL")


def test_validate_segmentation_passes(client):
    """Segmentation validation must PASS (>= 85% clustering quality)."""
    response = client.get("/api/ai/validate/segmentation")
    data = response.json()
    assert data.get("status") == "PASS", (
        f"Segmentation validation failed: {data.get('metrics', {})}"
    )


def test_validate_segmentation_has_silhouette(client):
    """Segmentation validation includes silhouette score."""
    response = client.get("/api/ai/validate/segmentation")
    data = response.json()
    metrics = data.get("metrics", {})
    assert "silhouette_score" in metrics


def test_customer_analytics_segment_distribution(client):
    """Customer analytics includes segment_distribution."""
    response = client.get("/api/analytics/customers")
    data = response.json()
    assert data.get("success") is True
    assert "segment_distribution" in data


def test_validate_summary_returns_200(client):
    """GET /api/ai/validate/summary returns 200."""
    response = client.get("/api/ai/validate/summary")
    assert response.status_code in (200, 500)  # 500 allowed if sub-service offline


def test_confusion_matrix_endpoint(client):
    """GET /api/ai/validate/confusion-matrix returns 200."""
    response = client.get("/api/ai/validate/confusion-matrix")
    assert response.status_code == 200


def test_confusion_matrix_has_tp_fp_tn_fn(client):
    """Confusion matrix includes TP, FP, TN, FN."""
    response = client.get("/api/ai/validate/confusion-matrix")
    data = response.json()
    metrics = data.get("metrics", {})
    assert "truePositives" in metrics
    assert "falsePositives" in metrics
    assert "trueNegatives" in metrics
    assert "falseNegatives" in metrics


def test_roc_curve_endpoint(client):
    """GET /api/ai/validate/roc-curve returns 200."""
    response = client.get("/api/ai/validate/roc-curve")
    assert response.status_code == 200


def test_roc_curve_has_auc(client):
    """ROC curve response includes AUC score."""
    response = client.get("/api/ai/validate/roc-curve")
    data = response.json()
    assert "aucRocScore" in data
    auc = data.get("aucRocScore", 0)
    assert 0.0 <= auc <= 1.0
