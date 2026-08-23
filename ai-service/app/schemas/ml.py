"""
app/schemas/ml.py – Pydantic Schemas for AI/ML Analytics APIs
"""

try:
    from pydantic import BaseModel
except ImportError:
    class BaseModel:
        pass

from typing import List, Dict, Any, Optional

class ForecastResponse(BaseModel):
    success: bool
    model: str
    target_accuracy: str
    accuracy_pct: float
    mae: float
    rmse: float
    mape: float
    forecast_horizon: str
    predictions: List[Dict[str, Any]]
    status: str

class CustomerSegmentationResponse(BaseModel):
    success: bool
    algorithm: str
    total_customers: int
    clusters_count: int
    silhouette_score: float
    quality_pct: float
    distribution: Dict[str, int]
    projections: List[Dict[str, Any]]

class RecommendationResponse(BaseModel):
    success: bool
    algorithm: str
    relevance_pct: float
    precision_at_k: float
    recall_at_k: float
    recommendations: List[Dict[str, Any]]

class AnomalyDetectionResponse(BaseModel):
    success: bool
    algorithm: str
    total_scanned: int
    anomalies_detected: int
    anomalies: List[Dict[str, Any]]
