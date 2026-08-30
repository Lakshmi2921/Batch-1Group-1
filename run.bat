@echo off
title ShopSense – Milestone 4 Full Platform Launcher
color 0A

echo.
echo  ============================================================
echo    ShopSense Multi-Vendor E-Commerce Analytics Platform
echo    Milestone 4 – Full Platform Launcher
echo  ============================================================
echo.

echo  [1/6] Starting Node.js Backend API on port 5000...
start "ShopSense Backend" cmd /k "cd /d "%~dp0backend" && node server.js"

timeout /t 3 /nobreak > nul

echo  [2/6] Starting AI / ML Microservice (FastAPI/Python) on port 8000...
start "ShopSense AI Service" cmd /k "cd /d "%~dp0ai-service" && python app.py"

timeout /t 3 /nobreak > nul

echo  [3/6] Starting Locust Load Dashboard on port 8089...
start "ShopSense Locust" cmd /k "cd /d "%~dp0" && node locust.js"

timeout /t 2 /nobreak > nul

echo  [4/6] Starting React Frontend on port 5173...
start "ShopSense Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

timeout /t 3 /nobreak > nul

echo  [5/6] Opening Service Launcher in browser...
start "" "http://localhost:5000/launcher"

timeout /t 2 /nobreak > nul

echo  [6/6] Opening BI Dashboard and Test Report...
start "" "%~dp0bi_dashboard.html"
start "" "%~dp0milestone4_tests.html"

echo.
echo  ============================================================
echo    All services started!
echo.
echo    Service                URL
echo    ─────────────────────────────────────────────────────────
echo    React Frontend         http://localhost:5173
echo    Node.js Backend API    http://localhost:5000
echo    API Health Check       http://localhost:5000/api/health
echo    Swagger API Docs       http://localhost:5000/api-docs
echo    Executive BI Dashboard http://localhost:5000/bi
echo    Locust Web Dashboard   http://localhost:8089
echo    AI / ML Service        http://localhost:8000
echo    AI Service Docs        http://localhost:8000/docs
echo    Test Report            milestone4_tests.html (file)
echo  ============================================================
echo.
timeout /t 3 /nobreak > nul
start "" "http://localhost:5000/bi"
start "" "http://localhost:8089"
pause
