# Backend — RouteDelay Classifier API

**Status:** Terimplementasi & Terverifikasi (`7/7 pytest` lulus pada Windows Python `3.11.9` dalam `13.25s`).

## Arsitektur & Endpoint (`backend/app/`)
- `GET /health`: Status model `nowcast` & `static`, jumlah fitur per mode, dan jumlah kelas.
- `GET /api/v1/schema`: Mengembalikan `ui_fields`, `feature_names`, `classes`, `feature_spec`, dan `model_metadata`.
- `POST /api/v1/predict`: Inferensi satu rute pada mode terpilih (`extra="forbid"`, menolak field leakage dengan HTTP `422`).
- `POST /api/v1/predict/compare`: Inferensi serentak `static` vs `nowcast` + `nowcast_minus_static_risk`.
- `POST /api/v1/triage/batch` & `GET /api/v1/triage/sample`: Peringkat antrean rute berbasis `alert_budget_pct`.
- `GET /api/v1/analytics/overview`: Menyajikan seluruh berkas `reports/*.csv` dan `reports/*.json`.

## Setup, Test & Run (Windows PowerShell)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m pytest -v
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```
