
# ShopSense – Multi-Vendor E-Commerce Analytics Platform

[![ShopSense CI/CD](https://github.com/your-org/shopsense/actions/workflows/ci.yml/badge.svg)](https://github.com/your-org/shopsense/actions)
[![Python 3.11](https://img.shields.io/badge/Python-3.11-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.104.1-green.svg)](https://fastapi.tiangolo.com/)
[![Docker](https://img.shields.io/badge/Docker-Ready-blue)](https://www.docker.com/)

An enterprise-grade, microservice-based **Multi-Vendor E-Commerce Analytics Platform** featuring AI-powered inventory demand forecasting, RFM customer segmentation, hybrid recommendation engines, real-time anomaly detection, interactive executive BI dashboards, and MLflow model tracking.

---

## 🚀 Key Features & Capabilities

- **Deployable FastAPI Analytics Engine**: Asynchronous microservice providing 20+ REST API endpoints for business intelligence and machine learning.
- **Dynamic Database Analytics**: Real-time GMV, Net Revenue, Platform Commission (10%), Vendor Payout Settlement, Average Order Value (AOV), and Refund Rate calculations without static hardcoding.
- **AI/ML Intelligence Core**:
  - **Demand Forecasting**: Random Forest Ensemble + Prophetic trend analysis (`Accuracy >= 80%`).
  - **Customer Segmentation**: RFM K-Means clustering & Silhouette quality validation (`Quality >= 85%`).
  - **Hybrid Recommendation Engine**: Content-Based TF-IDF + Collaborative filtering (`Relevance >= 75%`).
  - **Real-Time Anomaly Detection**: Isolation Forest on transaction volume & stock depletion rates.
- **MLflow Model Registry**: Experiment tracking, parameter logging, metric registration, and model lifecycle management.
- **Interactive Executive BI Dashboard**: Dynamic Streamlit + Plotly interface supporting interactive charts, filters, and CSV/PDF executive report exports.
- **Production Containerization**: Multi-service Docker & Docker Compose setup supporting PostgreSQL, MongoDB, FastAPI, Node.js Backend, and React Frontend.
- **Testing & Performance Load Suite**: Complete Pytest integration test suite and Locust load testing suite.
- **CI/CD Automation**: GitHub Actions pipeline for automated linting, building, testing, and container verification.

---

## 🏗️ System Architecture

```
[ React.js / Vite Frontend ] ──▶ [ Node.js Express Gateway :5000 ] ──▶ [ MongoDB ]
                                                │
[ Streamlit BI Dashboard ] ─────▶ [ FastAPI Analytics Engine :8000 ] ──▶ [ PostgreSQL / SQLite ]
                                                │
                                       [ MLflow Registry ]
```

---

## 🏃 Quick Start Guide

### Option 1: Launch via Docker Compose (Recommended)
```bash
docker compose up --build -d
```
- **FastAPI Analytics API**: `http://localhost:8000`
- **Swagger Documentation**: `http://localhost:8000/docs`
- **Express Backend**: `http://localhost:5000/api/health`
- **React Frontend**: `http://localhost:80`

---

### Option 2: Run Microservices Locally

#### 1. FastAPI Analytics Service (Port 8000)
```bash
cd ai-service
pip install -r requirements.txt
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

#### 2. Streamlit Executive BI Dashboard
```bash
cd ai-service
streamlit run bi_dashboard.py
```

#### 3. Express Backend (Port 5000)
```bash
cd backend
npm install
npm start
```

#### 4. React Frontend (Port 5173)
```bash
cd frontend
npm install
npm run dev
```

---

## 🧪 Testing & Validation

### Run Pytest Integration Suite
```bash
cd ai-service
pytest -v tests/
```

### Run Locust Performance Load Test
```bash
cd ai-service
locust -f locustfile.py --host=http://localhost:8000
```
Then visit `http://localhost:8089` to initiate user load simulations.

---

## 📚 Technical Documentation References

- 📖 [Administrative Manual](docs/admin-guide.md)
- 🔌 [API Specification](docs/api.md)
- 🏗️ [System Architecture](docs/architecture.md)
- 🚀 [Deployment Guide](docs/deployment.md)
- 🤖 [AI & ML Model Documentation](docs/ml-models.md)
- 🔄 [CI/CD Documentation](docs/cicd-documentation.md)

