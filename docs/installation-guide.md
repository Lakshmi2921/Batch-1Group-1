# Installation Guide

This document contains step-by-step instructions on setting up and running the ShopSense platform locally.

---

## 1. Environment Configurations

Make sure to populate a `.env` configuration file inside `/backend` directory before starting the services:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/shopsense
JWT_SECRET=shopsense_jwt_secret_key_2024_enterprise_grade
JWT_EXPIRE=7d
AI_SERVICE_URL=http://localhost:8000
CLIENT_URL=http://localhost:5173
```

---

## 2. Setting Up Backend & Databases

1. **Start Local MongoDB**: Ensure MongoDB service is running locally on port `27017`.
2. **Install Node Packages**:
   ```bash
   cd backend
   npm install
   ```
3. **Seed Database**: Feed database with test orders and admin profile:
   ```bash
   npm run seed
   ```
4. **Launch Server**:
   ```bash
   npm run dev
   ```

---

## 3. Setting Up React Frontend

1. **Install Packages**:
   ```bash
   cd frontend
   npm install
   ```
2. **Launch Client Dev Server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` on browser.

---

## 4. Setting Up Python Flask AI Service

1. **Install Requirements**:
   ```bash
   cd ai-service
   pip install -r requirements.txt
   ```
2. **Launch Python Server**:
   ```bash
   python app.py
   ```
   Server will run on `http://localhost:8000`.
