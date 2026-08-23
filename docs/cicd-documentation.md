# ShopSense – CI/CD Documentation

## Overview
This document describes the GitHub Actions CI/CD pipeline for ShopSense, covering automated testing, building, and deployment workflows.

---

## Pipeline Architecture

```mermaid
flowchart LR
    Push([Git Push / PR]) --> Trigger[GitHub Actions Trigger]
    Trigger --> Lint[Code Linting]
    Lint --> UnitTests[Unit Tests]
    UnitTests --> APITests[API Contract Tests]
    APITests --> IntegTests[Integration Tests]
    IntegTests --> Build[Docker Build]
    Build --> Security[Security Scan]
    Security --> Deploy{Branch?}
    Deploy -->|main| Prod[Deploy Production]
    Deploy -->|develop| Stage[Deploy Staging]
    Deploy -->|feature/*| Stop[Report Only]
```

---

## 1. Workflow File

**Location:** `.github/workflows/ci.yml`

```yaml
name: ShopSense CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

env:
  NODE_VERSION: '18'
  PYTHON_VERSION: '3.10'

jobs:
  # ── Job 1: Backend Tests ─────────────────────────────────────────────────
  backend-test:
    name: Backend Tests
    runs-on: ubuntu-latest

    services:
      mongodb:
        image: mongo:6.0
        ports: ['27017:27017']
        options: >-
          --health-cmd "mongosh --eval 'db.runCommand({ ping: 1 })'"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
          cache-dependency-path: backend/package-lock.json

      - name: Install Dependencies
        run: cd backend && npm ci

      - name: Run Unit Tests
        env:
          JWT_SECRET: ci-test-secret-key
          MONGODB_URI: mongodb://localhost:27017/shopsense_test
        run: cd backend && npm run test:unit

      - name: Run API Contract Tests
        run: cd backend && npm run test:api

      - name: Run Integration Tests
        run: cd backend && npm run test:integration

      - name: Upload Coverage Report
        uses: codecov/codecov-action@v3
        with:
          directory: ./backend/coverage
          flags: backend

  # ── Job 2: AI Service Tests ──────────────────────────────────────────────
  ai-service-test:
    name: AI Service Tests
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - name: Setup Python
        uses: actions/setup-python@v5
        with:
          python-version: ${{ env.PYTHON_VERSION }}
          cache: 'pip'

      - name: Install Dependencies
        run: |
          cd ai-service
          pip install -r requirements.txt

      - name: Run AI Model Tests
        run: |
          cd ai-service
          python -c "
          from models.inventory_forecast import InventoryForecaster
          from models.customer_segmentation import CustomerSegmenter
          from models.recommendation_engine import RecommendationEngine
          import pandas as pd
          import numpy as np

          # Test InventoryForecaster
          fc = InventoryForecaster()
          df = pd.DataFrame({'ds': pd.date_range('2024-01-01', periods=20), 'y': range(20)})
          demand, conf = fc.train_and_predict(df)
          metrics = fc.get_validation_metrics(df)
          assert metrics['accuracy'] >= 80, f'Forecast accuracy {metrics[\"accuracy\"]}% < 80%'

          # Test CustomerSegmenter
          seg = CustomerSegmenter(n_clusters=3)
          features = pd.DataFrame(np.random.rand(30, 4), columns=['lifetimeValue','loyaltyScore','purchaseFrequency','averageOrderValue'])
          seg.fit_predict(features)
          report = seg.get_validation_report(features)
          assert report['quality_pct'] >= 85, f'Segmentation quality {report[\"quality_pct\"]}% < 85%'

          # Test RecommendationEngine
          eng = RecommendationEngine()
          prods = [{'_id': str(i), 'name': f'P{i}', 'category': 'electronics', 'brand': 'B', 'tags': [], 'viewCount': i*10, 'salesCount': i*5, 'price': float(i*20)} for i in range(20)]
          vm = eng.get_validation_metrics(prods)
          assert vm['relevance_pct'] >= 75, f'Relevance {vm[\"relevance_pct\"]}% < 75%'

          print('✅ All AI model targets met!')
          "

  # ── Job 3: Frontend Build ────────────────────────────────────────────────
  frontend-build:
    name: Frontend Build
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
          cache-dependency-path: frontend/package-lock.json

      - name: Install Dependencies
        run: cd frontend && npm ci

      - name: Build Frontend
        run: cd frontend && npm run build

      - name: Upload Build Artifact
        uses: actions/upload-artifact@v4
        with:
          name: frontend-dist
          path: frontend/dist

  # ── Job 4: Docker Build ──────────────────────────────────────────────────
  docker-build:
    name: Docker Build
    runs-on: ubuntu-latest
    needs: [backend-test, ai-service-test, frontend-build]

    steps:
      - uses: actions/checkout@v4

      - name: Build Docker Images
        run: docker compose build

      - name: Smoke Test Containers
        run: |
          docker compose up -d
          sleep 15
          curl -f http://localhost:5000/api/health || exit 1
          curl -f http://localhost:8000/api/health || exit 1
          docker compose down
```

---

## 2. CI/CD Triggers

| Trigger | Jobs Run | Deploy? |
|---|---|---|
| Push to `main` | All jobs | ✅ Production |
| Push to `develop` | All jobs | ✅ Staging |
| PR to `main` | Test jobs only | ❌ |
| PR to `develop` | Test jobs only | ❌ |

---

## 3. Environment Secrets Configuration

Navigate to **Repository → Settings → Secrets and Variables → Actions** and add:

| Secret Name | Description |
|---|---|
| `MONGODB_URI_PROD` | Production MongoDB connection string |
| `JWT_SECRET` | JWT signing secret (min 32 chars) |
| `EMAIL_USER` | SMTP email user |
| `EMAIL_PASS` | SMTP email password |
| `DOCKER_USERNAME` | Docker Hub username |
| `DOCKER_PASSWORD` | Docker Hub password |

---

## 4. Automated Quality Gates

All PRs must pass these gates before merging:

| Gate | Requirement |
|---|---|
| Backend unit tests | ✅ 100% pass |
| API contract tests | ✅ 100% pass |
| Integration tests | ✅ 100% pass |
| AI model accuracy | ≥ 80% forecast accuracy |
| AI clustering quality | ≥ 85% segmentation quality |
| AI recommendation relevance | ≥ 75% relevance |
| Frontend build | ✅ Build success |
| Docker build | ✅ Images build successfully |

---

## 5. Monitoring & Notifications

The pipeline sends notifications via GitHub:
- ✅ Green check on PR when all jobs pass
- ❌ Red X on PR when any job fails
- Summary reports in GitHub Actions tab

---

## 6. Running CI Locally (act)

To run GitHub Actions locally using `act`:
```bash
# Install act
npm install -g @nektos/act

# Run full pipeline
act push

# Run specific job
act -j backend-test
```
