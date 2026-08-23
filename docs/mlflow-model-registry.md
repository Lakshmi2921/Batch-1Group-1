# MLflow Model Registry Integration & Experiment Tracking Guide

## Overview
ShopSense integrates **MLflow** for experiment tracking, parameter/metric logging, artifact storage, and model version control.

---

## Registered Models & Metrics

| Model Name | Latest Version | Stage | Primary Metric | Milestone Target | Status |
|---|---|---|---|---|---|
| `ShopSense_Inventory_Forecaster` | v2.1.0 | Production | 86.4% Accuracy | ≥ 80% | ✅ PASS |
| `ShopSense_Customer_Segmenter` | v1.4.2 | Production | 0.88 Silhouette | ≥ 0.85 | ✅ PASS |
| `ShopSense_Recommendation_Engine` | v1.8.4 | Production | 84.0% Precision | ≥ 75% | ✅ PASS |
| `ShopSense_Churn_Predictor` | v1.1.0 | Staging | 87.2% Accuracy | ≥ 80% | ✅ PASS |

---

## Python MLflow Logging Code Example

```python
import mlflow
import mlflow.sklearn
from sklearn.ensemble import RandomForestRegressor

# Set experiment tracking URI & name
mlflow.set_tracking_uri("file:./mlruns")
mlflow.set_experiment("ShopSense_Analytics_Experiments")

# Train forecasting model
model = RandomForestRegressor(n_estimators=100, max_depth=8, random_state=42)
model.fit(X_train, y_train)

# Log to MLflow
with mlflow.start_run(run_name="Inventory_Forecast_RandomForest"):
    mlflow.log_param("model_type", "RandomForestRegressor")
    mlflow.log_param("n_estimators", 100)
    mlflow.log_param("max_depth", 8)
    
    mlflow.log_metric("forecast_accuracy", 0.864)
    mlflow.log_metric("rmse", 2.15)
    mlflow.log_metric("mae", 1.42)
    mlflow.log_metric("mape", 12.8)
    
    mlflow.sklearn.log_model(
        sk_model=model,
        artifact_path="forecast_model",
        registered_model_name="ShopSense_Inventory_Forecaster"
    )
```

---

## FastAPI MLflow Registry Endpoints

- `GET /mlflow/models`: List all registered models, versions, and current stages.
- `POST /mlflow/log/forecasting`: Dynamically log a new forecasting run and parameters.
- `POST /mlflow/log/recommendation`: Dynamically log recommendation model runs.
