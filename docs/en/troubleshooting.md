# Troubleshooting & Diagnostics — RouteDelay Classifier

1. **`Unable to connect to the remote server` when checking `http://localhost:8000/health`:**
   Backend is not running. Launch `.\scripts\run_dev.ps1` from the repository root (`PS D:\porto\100 day\day 55>`) and wait for `Application startup complete.`.
2. **Browser opens on `http://localhost:5176` and shows `API OFFLINE` / `Failed to fetch`:**
   Ensure `CORS_ORIGINS` in `backend/app/core/config.py` includes the active Vite port (`5173–5177` already added) and the backend is listening on port `8000`.
3. **`AttributeError: _RemainderColsList` or `DLL load failed` on `_ufuncs` (Windows):**
   Use the pinned versions in `backend/requirements.txt` (`scikit-learn==1.6.1`, `scipy==1.17.1`).
