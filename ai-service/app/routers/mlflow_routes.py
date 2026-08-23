"""
app/routers/mlflow_routes.py – MLflow Model Registry Router
"""

from fastapi import APIRouter, Body
from app.services.mlflow_service import MLflowRegistryService
from app.services.workflow_pipeline import AutomatedAnalyticsWorkflowPipeline

router = APIRouter(prefix="/mlflow", tags=["MLflow Registry"])
registry_service = MLflowRegistryService()
pipeline_service = AutomatedAnalyticsWorkflowPipeline()

@router.get("/models")
def list_registered_models():
    """
    MLflow Model Registry Integration: List all registered AI models,
    versions, metrics, parameters, and registry stages.
    """
    return {
        "success": True,
        "registry_experiment": registry_service.experiment_name,
        "models": registry_service.get_registered_models()
    }

@router.post("/log/forecasting")
def log_forecasting_model(
    model_type: str = Body("RandomForestEnsemble"),
    accuracy: float = Body(86.4),
    stage: str = Body("Production")
):
    """Log forecasting model run to MLflow."""
    record = registry_service.log_and_register_forecasting_model(
        model_type=model_type,
        accuracy=accuracy,
        stage=stage
    )
    return {"success": True, "logged_record": record}

@router.post("/log/recommendation")
def log_recommendation_model(
    model_type: str = Body("HybridCollaborativeContent"),
    precision: float = Body(0.84),
    stage: str = Body("Production")
):
    """Log recommendation model run to MLflow."""
    record = registry_service.log_and_register_recommendation_model(
        model_type=model_type,
        precision=precision,
        stage=stage
    )
    return {"success": True, "logged_record": record}

@router.post("/pipeline/run")
def run_mlflow_pipeline():
    """Run automated MLflow pipeline for training & registering all ML models."""
    res = pipeline_service.run_pipeline()
    return {"success": True, "message": "MLflow pipeline completed", "result": res}
