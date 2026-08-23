"""
test_mlflow_registry.py – Unit Tests for MLflow Service Integration
"""

import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app.services.mlflow_service import MLflowRegistryService


def test_mlflow_logging_and_registration():
    svc = MLflowRegistryService()
    record = svc.log_and_register_forecasting_model(
        model_type="RandomForestEnsemble",
        accuracy=86.4,
        rmse=2.15,
        mae=1.42,
        stage="Production"
    )

    assert record["model_name"] == "ShopSense_Inventory_Forecaster"
    assert record["metrics"]["forecast_accuracy_pct"] == 86.4
    assert record["metrics"]["meets_target"] is True
    assert record["stage"] == "Production"


def test_registered_models_retrieval():
    svc = MLflowRegistryService()
    models = svc.get_registered_models()
    assert len(models) >= 4
    names = [m["model_name"] for m in models]
    assert "ShopSense_Inventory_Forecaster" in names
    assert "ShopSense_Customer_Segmenter" in names
    assert "ShopSense_Recommendation_Engine" in names
