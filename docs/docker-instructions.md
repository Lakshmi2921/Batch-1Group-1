# Docker Instructions – ShopSense Platform
## Milestone 4 – Deployment & Packaging Guide

---

## Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Docker Desktop | ≥ 24.x | https://docs.docker.com/get-docker/ |
| Docker Compose | ≥ 2.x (included with Docker Desktop) | Bundled |
| Git | Any | https://git-scm.com |

Verify installation:
```bash
docker --version          # Docker version 24.x.x
docker compose version    # Docker Compose version v2.x.x
```

---

## Quick Start (Recommended)

```bash
# 1. Clone the repository
git clone <repository-url>
cd "milestone 2"

# 2. Start all services (build + run)
docker-compose up --build

# 3. Verify all 6 services are healthy
docker-compose ps
```

### Access URLs After Startup

| Service | URL | Description |
|---------|-----|-------------|
| **Frontend** | http://localhost:80 | React Web Application |
| **Backend API** | http://localhost:5000/api/health | Node.js REST API |
| **Swagger UI** | http://localhost:5000/api-docs | Interactive API Documentation |
| **AI Service** | http://localhost:8000/health | FastAPI ML Microservice |
| **FastAPI Docs** | http://localhost:8000/docs | OpenAPI Swagger (FastAPI) |
| **FastAPI ReDoc** | http://localhost:8000/redoc | Alternative API Docs |

> Expected startup time: **60–90 seconds** (first build with downloads)

---

## Service Architecture

```
┌─────────────────────────────────────────────────────┐
│                  Docker Compose Network              │
│                                                     │
│  ┌──────────┐   ┌──────────┐   ┌───────────────┐  │
│  │ Frontend │   │ Backend  │   │  AI Service   │  │
│  │  :80     │──▶│  :5000   │──▶│    :8000      │  │
│  │ (nginx)  │   │ (node)   │   │  (FastAPI)    │  │
│  └──────────┘   └──────────┘   └───────────────┘  │
│                      │                 │            │
│              ┌───────┴──────┐  ┌───────┴──────┐   │
│              │   MongoDB    │  │  PostgreSQL  │   │
│              │  :27017      │  │    :5432     │   │
│              └──────────────┘  └──────────────┘   │
│                                    ┌───────────┐   │
│                                    │   Redis   │   │
│                                    │   :6379   │   │
│                                    └───────────┘   │
└─────────────────────────────────────────────────────┘
```

---

## Environment Variables

### Backend (Node.js)

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `5000` | Server port |
| `MONGODB_URI` | `mongodb://mongodb:27017/shopsense` | MongoDB connection string |
| `REDIS_URL` | `redis://redis:6379` | Redis connection |
| `JWT_SECRET` | *(set in compose)* | JWT signing secret |
| `JWT_EXPIRE` | `7d` | JWT expiry duration |
| `NODE_ENV` | `production` | Runtime mode |
| `AI_SERVICE_URL` | `http://ai-service:8000` | AI microservice URL |

### AI Service (FastAPI)

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | `postgresql://postgres:postgres@postgres:5432/shopsense` | PostgreSQL DSN |
| `MONGODB_URI` | `mongodb://mongodb:27017/shopsense` | MongoDB connection |
| `MLFLOW_TRACKING_URI` | `file:./mlruns` | MLflow tracking store |
| `PORT` | `8000` | Service port |

> ⚠️ **Never commit real secrets.** Copy `.env.example` to `.env` and fill in production values.

---

## Build Individual Images

```bash
# Build only the backend
docker build -t shopsense-backend:latest ./backend

# Build only the AI service
docker build -t shopsense-ai-service:latest ./ai-service

# Build only the frontend
docker build -t shopsense-frontend:latest ./frontend
```

---

## Useful Docker Compose Commands

```bash
# Start in detached (background) mode
docker-compose up -d

# Start with fresh rebuild
docker-compose up --build --force-recreate

# Scale the AI service to 2 instances
docker-compose up --scale ai-service=2

# View live logs for a specific service
docker-compose logs -f backend
docker-compose logs -f ai-service

# Stop all services (preserve volumes)
docker-compose stop

# Stop and remove all containers
docker-compose down

# Stop and remove containers AND volumes (full reset)
docker-compose down -v

# View resource usage
docker stats

# Execute a command inside a running container
docker-compose exec backend node -e "console.log('Backend OK')"
docker-compose exec ai-service python -c "import fastapi; print('FastAPI OK')"
```

---

## Health Checks

All services include built-in Docker health checks. Verify:

```bash
# Check health status of all containers
docker-compose ps

# Example output:
# shopsense_postgres   postgres    healthy   0.0.0.0:5432->5432/tcp
# shopsense_mongodb    mongo       healthy   0.0.0.0:27017->27017/tcp
# shopsense_redis      redis       healthy   0.0.0.0:6379->6379/tcp
# shopsense_ai_service fastapi     healthy   0.0.0.0:8000->8000/tcp
# shopsense_backend    node        healthy   0.0.0.0:5000->5000/tcp
# shopsense_frontend   nginx       running   0.0.0.0:80->80/tcp

# Manual health check
curl http://localhost:5000/api/health   # Backend
curl http://localhost:8000/health       # AI Service
```

---

## Seeding Demo Data

```bash
# Seed the database with demo vendors, products, orders, and customers
docker-compose exec backend npm run seed
```

---

## Troubleshooting

### Port Already in Use
```bash
# Find what's using port 5000
netstat -ano | findstr :5000   # Windows
lsof -i :5000                  # Linux/Mac

# Change port in docker-compose.yml:
# ports: - "5001:5000"
```

### MongoDB Won't Connect
```bash
# Check MongoDB container logs
docker-compose logs mongodb

# Verify MongoDB is healthy
docker-compose exec mongodb mongosh --eval "db.adminCommand('ping')"
```

### AI Service Fails to Start (PostgreSQL not ready)
The AI service has a `service_healthy` dependency on PostgreSQL. Check:
```bash
docker-compose logs postgres
docker-compose logs ai-service
```

### Build Fails (npm/pip errors)
```bash
# Clear Docker build cache and retry
docker-compose build --no-cache

# For Windows: ensure line endings are correct
git config core.autocrlf false
```

### Check Container Resource Usage
```bash
docker stats --no-stream
```

---

## Production Deployment Notes

1. **Change all secrets** in `docker-compose.yml` before deploying
2. **Use Docker secrets** or a secrets manager (AWS Secrets Manager, HashiCorp Vault) for production
3. **Enable HTTPS**: Add an nginx reverse proxy with TLS termination
4. **Use external managed databases**: AWS RDS (PostgreSQL), MongoDB Atlas, ElastiCache (Redis)
5. **Set resource limits** in docker-compose.yml:
   ```yaml
   deploy:
     resources:
       limits:
         memory: 512M
         cpus: '0.5'
   ```
