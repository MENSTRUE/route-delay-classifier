# Arsitektur Sistem & Kontrak API — RouteDelay Classifier

```mermaid
sequenceDiagram
    participant U as Dispatcher / Browser
    participant FE as React + Recharts Console
    participant API as FastAPI Backend (:8000)
    participant RT as RouteDelayRuntime
    participant ML as Static & Nowcast .joblib

    U->>FE: Buka Konsol
    FE->>API: GET /health + GET /api/v1/schema + GET /api/v1/analytics/overview
    API-->>FE: Mode tersedia, ui_fields dinamis, dan tabel reports/*.csv
    U->>FE: Ubah Slider/Dropdown Fitur
    FE->>API: POST /api/v1/predict/compare
    API->>RT: score_records("static") & score_records("nowcast")
    RT->>ML: predict_proba()
    ML-->>API: Probabilitas kelas & delta risiko
    API-->>FE: JSON Response (CORS :5173-:5177)
```

## Endpoint Utama (`backend/app/api/routes/`)
- `GET /health`
- `GET /api/v1/schema`
- `POST /api/v1/predict` (strict anti-leakage HTTP `422`)
- `POST /api/v1/predict/compare`
- `POST /api/v1/triage/batch` & `GET /api/v1/triage/sample`
- `GET /api/v1/analytics/overview`
