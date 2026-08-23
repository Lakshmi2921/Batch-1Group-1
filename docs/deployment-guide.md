# ShopSense – Deployment Guide

## Overview
This guide covers deployment of the ShopSense platform using Docker, Docker Compose, and GitHub Actions CI/CD.

---

## Prerequisites

| Tool | Version | Purpose |
|---|---|---|
| Node.js | ≥ 18.0.0 | Backend runtime |
| Python | ≥ 3.10 | AI/ML Service |
| MongoDB | ≥ 6.0 | Primary database |
| Redis | ≥ 7.0 | Cache layer |
| Docker | ≥ 24.0 | Containerization |
| Docker Compose | ≥ 2.20 | Multi-container orchestration |

---

## 1. Local Development Setup

### Step 1: Clone & Configure
```bash
git clone https://github.com/your-org/shopsense.git
cd shopsense
```

### Step 2: Backend Configuration
```bash
cd backend
cp .env.example .env
# Edit .env with your values
```

**Required `.env` variables:**
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/shopsense
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
JWT_EXPIRE=7d
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your@email.com
EMAIL_PASS=your-app-password
AI_SERVICE_URL=http://localhost:8000
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=100
```

### Step 3: Install Dependencies
```bash
# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

### Step 4: Seed Database
```bash
cd backend && npm run seed
```

### Step 5: Start Services
```bash
# Terminal 1 – MongoDB
mongod --dbpath /data/db

# Terminal 2 – Redis
redis-server

# Terminal 3 – Backend
cd backend && npm run dev

# Terminal 4 – AI Service (FastAPI / Uvicorn)
cd ai-service
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000


# Terminal 5 – Frontend
cd frontend && npm run dev
```

**Access URLs:**
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000
- API Docs: http://localhost:5000/api-docs
- AI Service: http://localhost:8000

---

## 2. Docker Deployment

### Build & Start All Services
```bash
# From project root
docker compose up --build -d
```

### docker-compose.yml Overview
```yaml
services:
  backend:    # Node.js API on port 5000
  ai-service: # Flask ML service on port 8000
  frontend:   # Vite React app on port 3000
  mongodb:    # MongoDB on port 27017
  redis:      # Redis cache on port 6379
```

### Service Management
```bash
# View logs
docker compose logs -f backend
docker compose logs -f ai-service

# Stop all services
docker compose down

# Stop and remove volumes
docker compose down -v

# Rebuild a specific service
docker compose up --build backend
```

---

## 3. Environment-Specific Configuration

### Development
```env
NODE_ENV=development
# Uses morgan logging, detailed errors
```

### Production
```env
NODE_ENV=production
# Disables morgan, stack traces hidden
# Requires HTTPS via reverse proxy (Nginx)
```

---

## 4. Cloud Deployment (AWS / GCP / Azure)

### Option A: VM + Docker Compose
1. Provision VM (Ubuntu 22.04, minimum 4GB RAM)
2. Install Docker & Docker Compose
3. Clone repository
4. Configure `.env` with production values
5. Run `docker compose up -d`
6. Configure Nginx reverse proxy

### Option B: Container Registry + Cloud Run
```bash
# Build and push images
docker build -t shopsense-backend ./backend
docker tag shopsense-backend gcr.io/PROJECT_ID/shopsense-backend
docker push gcr.io/PROJECT_ID/shopsense-backend
```

### Nginx Configuration (Production)
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /api/ {
        proxy_pass http://localhost:5000;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    location /api/ai/ {
        proxy_pass http://localhost:8000;
    }
}
```

---

## 5. Database Management

### Seed Production Data
```bash
cd backend && npm run seed
```

### Backup MongoDB
```bash
mongodump --uri="mongodb://localhost:27017/shopsense" --out=/backup/$(date +%Y%m%d)
```

### Restore MongoDB
```bash
mongorestore --uri="mongodb://localhost:27017/shopsense" /backup/YYYYMMDD/shopsense
```

---

## 6. Health Checks

```bash
# Backend health
curl http://localhost:5000/api/health

# AI service health
curl http://localhost:8000/api/health

# AI model validation
curl http://localhost:8000/api/ai/validate/summary
```

---

## 7. Troubleshooting

| Issue | Cause | Fix |
|---|---|---|
| MongoDB connection failed | MongoDB not running | Start with `mongod` or via Docker |
| AI service unavailable | Flask not running | Start `python app.py` or Docker |
| JWT errors | Wrong secret in .env | Match JWT_SECRET across services |
| Redis connection failed | Redis not running | Start with `redis-server` |
| CORS errors | Frontend origin not in whitelist | Check `security.js` CORS config |
| Port conflicts | Services on same port | Update PORT in .env |
