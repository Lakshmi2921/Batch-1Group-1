# FastAPI Microservices Specification & API Reference

## Overview
ShopSense exposes high-performance REST microservices built with **FastAPI** and **Uvicorn**.

---

## Service Running Instructions

To launch the FastAPI analytics service locally:

```bash
cd ai-service
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Open Interactive Swagger UI Documentation:
`http://localhost:8000/docs`

---

## Core API Routes Summary

### 1. Vendor Analytics (`/vendors`)
- `GET /vendors/`: Get overall vendor performance overview.
- `GET /vendors/rankings`: Step 3 Marketplace Benchmarking rankings & score breakdown.
- `GET /vendors/{vendor_id}`: Detailed benchmark analytics for a single vendor.

### 2. Products (`/products`)
- `GET /products/`: Product catalogue performance, top sellers, and stock risk alerts.

### 3. Revenue Analytics (`/analytics`)
- `GET /analytics/`: Step 2 Advanced Revenue Analysis (GMV, profit margins, growth rates).
- `GET /analytics/gmv`: Summary GMV and gross/net profit figures.

### 4. AI Forecasting (`/forecasting`)
- `GET/POST /forecasting/predict`: AI inventory demand prediction (RandomForest + Prophet hybrid).

### 5. Customer Intelligence (`/customers`)
- `GET /customers/`: RFM customer segmentation, CLV, and churn probability.

### 6. MLflow Model Registry (`/mlflow`)
- `GET /mlflow/models`: List registered model versions and stages.
- `POST /mlflow/log/forecasting`: Log forecasting model parameters and metrics.

### 7. Business Intelligence & Reports (`/bi`)
- `GET /bi/dashboard`: BI metrics payload.
- `GET /bi/export`: Export platform metrics in `csv`, `json`, or `pdf` format.

### 8. Testing & QA (`/testing`)
- `POST /testing/mock-data/generate`: Generate up to 500,000 synthetic transactions for load testing.
- `GET /testing/alerts`: Retrieve smart threshold & anomaly notifications.
- `GET /testing/suite/run`: Execute automated test suite validation.
