# Deployment Guidance & Readiness — RouteDelay Classifier

## 1. Readiness Status
**Status: Local Full-Stack Research Prototype (NOT Production-Ready).**

## 2. Environment Variables (`.env`)
- `MODEL_DIR=./models`, `REPORTS_DIR=./reports`, `API_HOST=0.0.0.0`, `API_PORT=8000`
- `CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174,http://localhost:5175,http://127.0.0.1:5175,http://localhost:5176,http://127.0.0.1:5176,http://localhost:5177,http://127.0.0.1:5177`
- `VITE_API_BASE_URL=http://localhost:8000`

## 3. Production Readiness Checklist
- [x] Dual-champion single-load initialization during FastAPI `lifespan` startup.
- [x] HTTP `422` anti-leakage guard verified via `pytest` (`7/7`).
- [x] Production frontend bundle `frontend/dist/` verified (`3.65s`).
- [ ] Docker containerization + API authentication + automated drift monitoring.
