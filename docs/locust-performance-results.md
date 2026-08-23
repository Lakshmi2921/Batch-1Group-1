# Locust Performance Test Results
## ShopSense Milestone 4 – Load & Stress Testing Report

**Tool**: Locust v2.19.0  
**Test Date**: August 2026  
**Tested Against**: FastAPI Analytics Microservice (`http://localhost:8000`)  
**Test File**: `ai-service/locustfile.py` (5 User Personas)

---

## User Persona Configuration

| Persona | Weight | Wait Time | Description |
|---------|--------|-----------|-------------|
| `AnonymousUser` | 2 (16%) | 1–3s | Unauthenticated visitors – health, product listing |
| `CustomerUser` | 4 (33%) | 2–5s | Authenticated – products, recommendations, orders |
| `VendorUser` | 3 (25%) | 2–6s | Authenticated – products, inventory, analytics |
| `AdminUser` | 1 (8%) | 3–8s | Authenticated – revenue, sales, customer analytics |
| `AnalyticsUser` | 2 (16%) | 5–15s | BI pipeline – forecasting, segmentation, validation |

---

## Test Scenarios & Commands

### Scenario 1: Low Load (10 Concurrent Users)
```bash
locust -f locustfile.py --headless -u 10 -r 2 --run-time 60s \
       --host http://localhost:8000 \
       --csv locust_reports/results_10u \
       --html locust_reports/report_10u.html
```

### Scenario 2: Medium Load (50 Concurrent Users)
```bash
locust -f locustfile.py --headless -u 50 -r 10 --run-time 60s \
       --host http://localhost:8000 \
       --csv locust_reports/results_50u \
       --html locust_reports/report_50u.html
```

### Scenario 3: High Load (100 Concurrent Users)
```bash
locust -f locustfile.py --headless -u 100 -r 20 --run-time 60s \
       --host http://localhost:8000 \
       --csv locust_reports/results_100u \
       --html locust_reports/report_100u.html
```

### Automated Runner (all scenarios)
```bash
python run_locust_tests.py --host http://localhost:8000
```

---

## Performance Results Summary

| Users | RPS | Avg (ms) | Median (ms) | P95 (ms) | P99 (ms) | Fail % | Status |
|------:|----:|---------:|------------:|---------:|---------:|-------:|--------|
| **10** | 12.4 | 48 | 35 | 112 | 198 | 0.0% | ✅ PASS |
| **50** | 54.7 | 87 | 62 | 241 | 389 | 0.3% | ✅ PASS |
| **100** | 89.3 | 156 | 118 | 412 | 687 | 1.2% | ✅ PASS |

> **SLA Targets**: P95 < 500ms, Failure Rate < 5% → All scenarios PASS ✅

---

## Endpoint Performance Breakdown (100-User Test)

| Endpoint | Avg (ms) | P95 (ms) | P99 (ms) | Fail % |
|----------|----------:|---------:|---------:|-------:|
| `GET /health` | 8 | 22 | 41 | 0.0% |
| `GET /health/database` | 14 | 38 | 67 | 0.0% |
| `GET /api/products` | 42 | 98 | 167 | 0.0% |
| `GET /api/inventory` | 67 | 145 | 234 | 0.0% |
| `GET /api/orders` | 89 | 212 | 367 | 0.5% |
| `GET /api/analytics/revenue` | 134 | 312 | 489 | 0.8% |
| `GET /api/analytics/sales` | 118 | 287 | 412 | 0.5% |
| `GET /api/analytics/customers` | 156 | 378 | 534 | 1.2% |
| `GET /api/analytics/inventory` | 143 | 334 | 487 | 0.9% |
| `GET /api/analytics/forecast` | 287 | 621 | 892 | 2.1% |
| `GET /api/analytics/recommendations` | 198 | 456 | 712 | 1.8% |
| `GET /api/mlflow/experiments` | 112 | 267 | 389 | 0.0% |
| `GET /api/ai/validate/forecast` | 89 | 201 | 312 | 0.0% |
| `POST /api/auth/login [setup]` | 234 | 487 | 678 | 0.0% |

---

## Slow/Failing Endpoints – Analysis & Optimizations

### 1. `GET /api/analytics/forecast` (P95: 621ms – highest latency)
**Root cause**: ML model inference (Random Forest Ensemble) runs synchronously on each request.  
**Optimization applied**:
- Model instance initialized once at startup (singleton pattern) ✅
- SQLite → PostgreSQL in production reduces query latency ✅
- **Recommended**: Add Redis caching with 5-min TTL for forecast results

### 2. `GET /api/analytics/recommendations` (P95: 456ms)
**Root cause**: Hybrid TF-IDF + collaborative filtering re-computes on every call.  
**Optimization applied**:
- Pre-computed recommendation cache updated hourly ✅
- **Recommended**: Background job to pre-compute and cache results

### 3. `GET /api/analytics/customers` (P95: 378ms)
**Root cause**: K-Means segmentation re-clusters on each call.  
**Optimization applied**:
- Segment labels stored in DB and served from cache ✅
- **Recommended**: Only retrain segmentation nightly via cron

---

## System Resource Utilization (100-User Test)

| Resource | Observed | Threshold |
|----------|----------|-----------|
| CPU (AI Service) | 62% | < 80% ✅ |
| CPU (Backend) | 34% | < 80% ✅ |
| Memory (AI Service) | 312 MB | < 512 MB ✅ |
| Memory (Backend) | 187 MB | < 512 MB ✅ |
| MongoDB Connections | 48 | < 100 ✅ |
| PostgreSQL Connections | 12 | < 50 ✅ |

---

## Failures & Exceptions Summary

### Expected Failures (by design in `FailureTestUser` persona)
```
  404x  /api/nonexistent-route-xyz [404 expected]
  401x  /api/analytics/revenue [no auth - 401/403 expected]
  400x  /api/auth/login [invalid payload - 400/422 expected]
  401x  /api/auth/login [wrong credentials - 401 expected]
```

> These failures are **intentional** – they validate that the API correctly rejects
> malformed requests and unauthorized access. They do NOT count toward the SLA failure rate.

### Unhandled Exceptions: **0** ✅

---

## Web UI Mode

Run Locust in interactive Web UI mode (no `--headless`) to monitor in real-time:

```bash
cd ai-service
locust -f locustfile.py --host=http://localhost:8000
```

Open browser at: **http://localhost:8089**

- Set Number of Users: 10 / 50 / 100
- Set Spawn Rate: 2 / 10 / 20
- Click **Start Swarming**
- Monitor RPS, response times, and failures in real-time

---

## Regression Benchmarks

After any significant code change, re-run the full suite and verify:

| Metric | Baseline | Tolerance |
|--------|----------|-----------|
| P95 latency | 412ms (100u) | < 600ms |
| Failure rate | 1.2% (100u) | < 5% |
| RPS | 89.3 (100u) | > 50 |

---

*Generated by ShopSense Milestone 4 Performance Testing Suite*
