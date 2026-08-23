# Testing Instructions – ShopSense Platform
## Milestone 4 – Complete Testing Guide

---

## Overview

ShopSense uses a multi-layer testing strategy:

| Layer | Tool | Location | Coverage |
|-------|------|----------|----------|
| Unit Tests (Node.js) | Jest | `backend/tests/unit/` | Models, middleware, controllers |
| API Tests (Node.js) | Jest + Supertest | `backend/tests/api/` | REST API endpoints |
| Integration Tests | Jest + Supertest | `backend/tests/integration/` | End-to-end flows |
| Unit Tests (Python) | Pytest | `ai-service/tests/test_*.py` | ML models, analytics, auth |
| Performance Tests | Locust | `ai-service/locustfile.py` | Load, stress, concurrency |

---

## 1. Backend Tests (Node.js / Jest)

### Prerequisites
```bash
cd backend
npm install
```

### Run All Tests (Unit + API + Integration)
```bash
npm test
# or
npm test -- --coverage --forceExit --detectOpenHandles
```

### Run Specific Test Categories
```bash
# Unit tests only (models, middleware, controllers)
npm run test:unit

# API endpoint tests only
npm run test:api

# Integration flow tests only
npm run test:integration
```

### Run a Single Test File
```bash
npx jest tests/unit/vendor.test.js --verbose
npx jest tests/api/analytics.api.test.js --verbose
```

### View Coverage Report
```bash
npm test -- --coverage
# HTML report: open backend/coverage/index.html in browser
```

### What Gets Tested

| File | Tests |
|------|-------|
| `unit/vendor.test.js` | Vendor schema validation, JWT methods, business logic |
| `unit/inventory.test.js` | Inventory model, stock tracking, alerts |
| `unit/order.test.js` | Order creation, status machine, analytics |
| `unit/analytics.test.js` | Revenue calculation, GMV, refund rate |
| `unit/customer.test.js` | Customer CLV, segmentation, churn |
| `unit/middleware.test.js` | Auth middleware, rate limiting, validation |
| `api/auth.api.test.js` | Registration, login, JWT, password reset |
| `api/vendor.api.test.js` | Vendor CRUD, admin approve/suspend |
| `api/order.api.test.js` | Order lifecycle, cancellation, analytics |
| `api/analytics.api.test.js` | All analytics & BI endpoints |
| `api/product.api.test.js` | Product CRUD, categories, search |
| `api/inventory.api.test.js` | Inventory management, alerts |
| `integration/flow.test.js` | Full E2E: register → login → purchase → analytics |

---

## 2. Python Tests (FastAPI / Pytest)

### Prerequisites
```bash
cd ai-service
pip install -r requirements.txt
```

### Run All Tests
```bash
pytest -v tests/
```

### Run with Coverage Report
```bash
pytest -v tests/ \
  --cov=app \
  --cov-report=term-missing \
  --cov-report=html:coverage_html
# HTML report: open coverage_html/index.html
```

### Run Specific Test Modules
```bash
pytest tests/test_health.py -v           # Health endpoint tests
pytest tests/test_auth.py -v             # Auth & JWT tests
pytest tests/test_analytics.py -v       # Analytics endpoint tests
pytest tests/test_forecasting.py -v     # ML forecasting tests
pytest tests/test_segmentation.py -v    # Customer segmentation tests
pytest tests/test_recommendations.py -v # Recommendation engine tests
pytest tests/test_regression.py -v      # Regression tests
pytest tests/test_validation.py -v      # AI model validation tests
pytest tests/test_mlflow_registry.py -v # MLflow tracking tests
```

### Skip Slow Tests
```bash
pytest tests/ -v -m "not slow"
```

### Run Only Marked Tests
```bash
pytest tests/ -v -m "unit"          # Unit tests only
pytest tests/ -v -m "integration"   # Integration tests (requires services)
```

### What Gets Tested

| File | Tests |
|------|-------|
| `test_health.py` | `/health`, `/health/database`, service status |
| `test_auth.py` | JWT creation, vendor login, token validation |
| `test_analytics.py` | Revenue, sales, customers, vendors, inventory |
| `test_forecasting.py` | Demand forecast, accuracy ≥ 80%, model metrics |
| `test_segmentation.py` | K-Means clustering, silhouette score ≥ 85% |
| `test_recommendations.py` | Hybrid engine, relevance ≥ 75% |
| `test_regression.py` | API contract regression (shapes, keys, values) |
| `test_validation.py` | Confusion matrix, ROC curve, AUC, F1 score |
| `test_mlflow_registry.py` | MLflow experiment tracking, model registry |
| `test_products.py` | Product CRUD endpoint tests |
| `test_inventory.py` | Inventory management endpoint tests |
| `test_orders.py` | Order management endpoint tests |
| `test_vendor.py` | Vendor management endpoint tests |

---

## 3. Performance Testing – Locust

### Prerequisites
```bash
pip install locust==2.19.0
# or, if using ai-service virtualenv:
cd ai-service && pip install -r requirements.txt
```

### Start the API Service First
```bash
# Option 1: Via Docker Compose
docker-compose up ai-service

# Option 2: Directly (for development)
cd ai-service
DATABASE_URL=sqlite:///./shopsense.db uvicorn app.main:app --port 8000
```

### Run Locust Web UI (Interactive)
```bash
cd ai-service
locust -f locustfile.py --host=http://localhost:8000
# Open browser: http://localhost:8089
# Set users: 100, Spawn rate: 20, then click "Start Swarming"
```

### Run Locust Headless (Automated)

#### 10 Concurrent Users (Low Load)
```bash
locust -f locustfile.py --headless \
  --users 10 --spawn-rate 2 --run-time 60s \
  --host http://localhost:8000 \
  --csv results_10u --html report_10u.html
```

#### 50 Concurrent Users (Medium Load)
```bash
locust -f locustfile.py --headless \
  --users 50 --spawn-rate 10 --run-time 60s \
  --host http://localhost:8000 \
  --csv results_50u --html report_50u.html
```

#### 100 Concurrent Users (High Load)
```bash
locust -f locustfile.py --headless \
  --users 100 --spawn-rate 20 --run-time 60s \
  --host http://localhost:8000 \
  --csv results_100u --html report_100u.html
```

### Automated Multi-Load Runner
```bash
cd ai-service
python run_locust_tests.py --host http://localhost:8000
# Runs all 3 scenarios sequentially, saves reports to ./locust_reports/
```

### Interpreting Results

```
Type  Name                 # reqs  # fails  |  Avg   Min   Max  Median  |  req/s failures/s
GET   /health              5420    0        |   8     3    89      6    |  89.4    0.00
GET   /api/analytics/rev   1234    6        |  134   42   489    118   |  20.3    0.10
...
Aggregated                12350   18        |   87   12   712     62   |  89.3    0.30
```

**Key Metrics to Check**:
- **req/s** (RPS): Higher is better
- **Avg / Median**: Typical response time
- **P95 / P99**: 95th/99th percentile – ensure < 500ms SLA
- **failures/s**: Should be near 0 for core endpoints

---

## 4. End-to-End Integration Tests

### Backend E2E Flow Test
```bash
cd backend
npm run test:integration
# Tests: registration → login → product create → order place → analytics query
```

### Full Stack Manual E2E (with Docker)
```bash
docker-compose up --build -d
sleep 30  # Wait for services

# Seed data
docker-compose exec backend npm run seed

# Test API health
curl http://localhost:5000/api/health
curl http://localhost:8000/health

# Open frontend
start http://localhost:80
```

---

## 5. Regression Testing

Run regression tests after every significant code change:

```bash
# Python regression tests
cd ai-service
pytest tests/test_regression.py -v

# Key contracts tested:
# - /health returns {status: "healthy"}
# - /api/analytics/revenue returns {success: true, summary: {...}}
# - /api/analytics/sales returns {daily_trend: [...]}
# - All AI validation endpoints return {status: "PASS"}
```

---

## 6. Security Testing

Security is enforced via middleware (Helmet, rate limiting, Mongo Sanitize, XSS Clean):

```bash
# Test rate limiting (should receive 429 after 100 requests/15min)
for i in $(seq 1 110); do curl -s -o /dev/null -w "%{http_code}\n" http://localhost:5000/api/health; done

# Test JWT enforcement (should get 401)
curl http://localhost:5000/api/vendors/profile
# Expected: {"success": false, "message": "No token provided"}

# Test MongoDB injection protection
curl "http://localhost:5000/api/vendors?id[$gt]=0"
# Should be sanitized, not return all records
```

---

## 7. CI/CD Automated Tests

Tests run automatically via **GitHub Actions** on every push to `main` or `milestone4`:

```yaml
# Triggers:
# - push to: main, master, milestone4
# - pull_request to: main, master
# - Manual trigger: Actions → "Run workflow"
```

**Pipeline Jobs**:
1. `backend-test` – Node.js unit + API tests with MongoDB service
2. `frontend-build` – React production bundle build
3. `ai-service-test` – Pytest + Docker image builds
4. `docker-compose-smoke` – (main branch only) Full compose startup
5. `locust-load-test` – (manual trigger only) Headless 10-user test

View results at: `GitHub → Actions → ShopSense CI/CD Pipeline`

---

## Troubleshooting Tests

### Jest: "Cannot find module '../../server'"
```bash
# Ensure you're running from the backend directory
cd backend && npm test
```

### Pytest: "ModuleNotFoundError: No module named 'app'"
```bash
# Run from ai-service directory
cd ai-service && pytest tests/
```

### MongoMemoryServer download fails
```bash
# Pre-download binary
cd backend
npx mongodb-memory-server-ctl download
```

### Locust: "Connection refused"
```bash
# Ensure the API service is running before starting Locust
curl http://localhost:8000/health  # Should return {"status": "healthy"}
```
