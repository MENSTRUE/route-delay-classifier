# Troubleshooting & Diagnostik — RouteDelay Classifier

1. **`Unable to connect to the remote server` saat cek `http://localhost:8000/health`:**
   Backend belum berjalan. Jalankan `.\scripts\run_dev.ps1` dari root repository (`PS D:\porto\100 day\day 55>`) dan tunggu pesan `Application startup complete.`.
2. **Browser terbuka di `http://localhost:5176` dan menampilkan `API OFFLINE` / `Failed to fetch`:**
   Pastikan `CORS_ORIGINS` di `backend/app/core/config.py` mencakup port aktif Vite (`5173–5177` sudah ditambahkan) dan backend aktif di port `8000`.
3. **`AttributeError: _RemainderColsList` atau `DLL load failed` pada `_ufuncs` (Windows):**
   Gunakan versi pin di `backend/requirements.txt` (`scikit-learn==1.6.1`, `scipy==1.17.1`).
