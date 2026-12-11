# Panduan Deployment & Kesiapan Produksi — RouteDelay Classifier

## 1. Status Kesiapan
**Status: Local Full-Stack Research Prototype (Belum Production-Ready).**

## 2. Variabel Environment (`.env`)
- `MODEL_DIR=./models`, `REPORTS_DIR=./reports`, `API_HOST=0.0.0.0`, `API_PORT=8000`
- `CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174,http://localhost:5175,http://127.0.0.1:5175,http://localhost:5176,http://127.0.0.1:5176,http://localhost:5177,http://127.0.0.1:5177`
- `VITE_API_BASE_URL=http://localhost:8000`

## 3. Production Readiness Checklist
- [x] Dual-champion dimuat sekali saat `lifespan` startup FastAPI.
- [x] Validasi anti-leakage HTTP `422` lulus `pytest` (`7/7`).
- [x] Frontend build produksi `frontend/dist/` lulus (`3.65s`).
- [ ] Kontainerisasi Docker + autentikasi API + pemantauan drift otomatis.
