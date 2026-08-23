"""
test_validation.py – Unit & Integration Tests for AI Model Validation Module.
Tests Confusion Matrix calculation and ROC Curve evaluation endpoints.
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


def test_validate_confusion_matrix_endpoint(client):
    """Verify /api/ai/validate/confusion-matrix returns valid TP, FP, TN, FN metrics."""
    response = client.get('/api/ai/validate/confusion-matrix')
    assert response.status_code == 200
    data = response.json()

    assert data.get("success") is True
    assert "metrics" in data
    metrics = data["metrics"]

    assert "confusionMatrix" in metrics
    assert len(metrics["confusionMatrix"]) == 2  # 2x2 matrix
    assert len(metrics["confusionMatrix"][0]) == 2

    assert "truePositives" in metrics
    assert "falsePositives" in metrics
    assert "trueNegatives" in metrics
    assert "falseNegatives" in metrics

    assert "accuracy" in metrics
    assert metrics["accuracy"] >= 70.0  # Accuracy target
    assert "status" in data
    assert data["status"] in ["PASS", "FAIL"]


def test_validate_roc_curve_endpoint(client):
    """Verify /api/ai/validate/roc-curve returns FPR, TPR, and AUC-ROC score."""
    response = client.get('/api/ai/validate/roc-curve')
    assert response.status_code == 200
    data = response.json()

    assert data.get("success") is True
    assert "aucRocScore" in data
    assert 0.5 <= data["aucRocScore"] <= 1.0  # Valid AUC range
    assert "rocPoints" in data
    assert isinstance(data["rocPoints"], list)
    assert len(data["rocPoints"]) > 0

    point = data["rocPoints"][0]
    assert "fpr" in point
    assert "tpr" in point
    assert "threshold" in point
