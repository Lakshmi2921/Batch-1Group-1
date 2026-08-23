"""
tests/test_recommendations.py – Pytest Integration Tests for Recommendation Engine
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


def test_recommendations_returns_200(client):
    """GET /api/analytics/recommendations returns 200."""
    response = client.get("/api/analytics/recommendations")
    assert response.status_code == 200


def test_validate_recommendation_returns_200(client):
    """GET /api/ai/validate/recommendation returns 200."""
    response = client.get("/api/ai/validate/recommendation")
    assert response.status_code == 200


def test_validate_recommendation_has_status(client):
    """Recommendation validation includes PASS/FAIL status."""
    response = client.get("/api/ai/validate/recommendation")
    data = response.json()
    assert "status" in data
    assert data["status"] in ("PASS", "FAIL")


def test_validate_recommendation_passes(client):
    """Recommendation engine must PASS (>= 75% relevance)."""
    response = client.get("/api/ai/validate/recommendation")
    data = response.json()
    assert data.get("status") == "PASS", (
        f"Recommendation validation failed: {data.get('metrics', {})}"
    )


def test_recommendation_precision_gte_75(client):
    """Recommendation precision must be >= 75% (Milestone 2/4 requirement)."""
    response = client.get("/api/ai/validate/recommendation")
    data = response.json()
    metrics = data.get("metrics", {})
    precision = metrics.get("precision", 0)
    assert precision >= 0.75, (
        f"Precision {precision} < 0.75 target"
    )


def test_recommendation_has_precision_recall_f1(client):
    """Recommendation validation includes precision, recall, f1."""
    response = client.get("/api/ai/validate/recommendation")
    data = response.json()
    metrics = data.get("metrics", {})
    assert "precision" in metrics
    assert "recall" in metrics
    assert "f1_score" in metrics


def test_recommendation_f1_in_valid_range(client):
    """Recommendation F1 score is between 0 and 1."""
    response = client.get("/api/ai/validate/recommendation")
    data = response.json()
    f1 = data.get("metrics", {}).get("f1_score", 0)
    assert 0.0 <= f1 <= 1.0
