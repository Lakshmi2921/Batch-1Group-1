# Business Intelligence (BI) Dashboard User Manual

## Overview
ShopSense provides two Business Intelligence interfaces:
1. **Interactive Streamlit Prototype (`ai-service/bi_dashboard.py`)**
2. **Enterprise React/HTML Web UI (`frontend/src/pages/bi/BusinessIntelligence.jsx`)**

---

## Streamlit Prototype Features

### How to Launch:
```bash
cd ai-service
streamlit run bi_dashboard.py
```

### Dashboard Tabs:
1. **📈 Revenue Analysis**: Interactive line graphs for GMV vs Net Profit, category share bar charts, and regional MoM growth tables.
2. **🏆 Marketplace Benchmarking**: Vendor leaderboard table with composite score badges (Platinum, Gold, Silver, Bronze) and peer score comparison.
3. **🤖 MLflow Model Registry**: Inspect versioned AI models, view validation metrics vs milestone targets, log new runs, and promote model stages.
4. **🔔 Smart Alert Center**: View critical threshold alerts and real-time anomaly detection spikes.
5. **📥 Reports & Data Export**: Instant download buttons for CSV, JSON, and executive PDF summary reports.
