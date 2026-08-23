# API Documentation (Swagger Specs Summary)

This document contains standard REST API definitions. Access the live interactive documentation at `http://localhost:5000/api-docs`.

---

## 1. Authentication Endpoints

### Register Customer Partner
- **URL**: `POST /api/auth/customer/register`
- **Payload**:
  ```json
  {
    "name": "Jane Doe",
    "email": "jane@example.com",
    "password": "password123",
    "phone": "+1555020033"
  }
  ```
- **Response**: `201 Created`

### Login Vendor Partner
- **URL**: `POST /api/auth/vendor/login`
- **Payload**:
  ```json
  {
    "email": "vendor1@shopsense.com",
    "password": "password123"
  }
  ```
- **Response**: `200 OK` (Returns JWT Bearer token)

---

## 2. Enhanced Sales Analytics Endpoints (Module 1)

### Enhanced KPI Summary (GMV, Cancelled Orders, Refund Rate)
- **URL**: `GET /api/analytics/sales/summary`
- **Headers**: `Authorization: Bearer <Token>`
- **Response**: `200 OK`
  ```json
  {
    "success": true,
    "data": {
      "orders": {
        "total": 1240,
        "cancelled": 87,
        "refunded": 23,
        "cancellationRate": 7.02,
        "refundRate": 2.12
      },
      "financials": {
        "gmv": 248590.50,
        "netRevenue": 223731.45,
        "totalProfit": 62147.63,
        "netMargin": 25.0
      }
    }
  }
  ```

### Top Vendors Ranking
- **URL**: `GET /api/analytics/vendors/top?limit=10`
- **Headers**: `Authorization: Bearer <AdminToken>`
- **Response**: `200 OK` (Ranked vendor list with market share %)

### Sales Density Heatmap
- **URL**: `GET /api/analytics/sales/heatmap`
- **Headers**: `Authorization: Bearer <Token>`
- **Response**: `200 OK` (7×24 day/hour matrix with peak slot analysis)

### Growth Trends (MoM, WoW, YoY)
- **URL**: `GET /api/analytics/sales/growth?months=12`
- **Headers**: `Authorization: Bearer <Token>`
- **Response**: `200 OK` (Monthly, weekly, yearly growth rates)

---

## 3. AI Model Validation Endpoints (Module 2)

### Confusion Matrix Evaluation
- **URL**: `GET /api/ai/validate/confusion-matrix`
- **Response**: `200 OK`
  ```json
  {
    "success": true,
    "model": "Customer Churn Classifier",
    "metrics": {
      "confusionMatrix": [[135, 15], [10, 40]],
      "accuracy": 87.5,
      "precision": 72.73,
      "recall": 80.0,
      "f1Score": 0.7619,
      "specificity": 90.0
    },
    "status": "PASS"
  }
  ```

### ROC Curve Evaluation
- **URL**: `GET /api/ai/validate/roc-curve`
- **Response**: `200 OK` (Returns FPR, TPR, and AUC-ROC score)

---

## 4. Personalization & Recommendation Endpoints (Module 3)

### Frequently Bought Together
- **URL**: `GET /api/recommendations/frequently-bought-together/:productId`
- **Response**: `200 OK` (Order co-occurrence items with confidence scores)

### Recently Viewed Products
- **URL**: `GET /api/recommendations/recently-viewed`
- **Headers**: `Authorization: Bearer <CustomerToken>`
- **Response**: `200 OK` (Unique recently browsed products)

---

## 5. Inventory Intelligence & Multi-Window Forecasting (Module 4)

### Multi-Window Inventory Forecast
- **URL**: `POST /api/inventory/forecast?productId=<ID>&window=7d|30d|90d`
- **Headers**: `Authorization: Bearer <VendorToken>`
- **Response**: `201 Created`
  ```json
  {
    "success": true,
    "data": {
      "summary": {
        "forecastWindow": "30 days",
        "predictedDemand": 150,
        "classification": {
          "isUnderstock": true,
          "isOverstock": false,
          "riskLabel": "UNDERSTOCK_RISK"
        }
      }
    }
  }
  ```

---

## 6. Performance & Load Testing (Module 5)

### Run Load Simulation
- **Command**: `npm run test:load`
- **Target**: 1,000+ concurrent virtual users via Artillery
