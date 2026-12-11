# System Architecture & API Contract — RouteDelay Classifier

```mermaid
sequenceDiagram
    participant U as Dispatcher / Browser
    participant FE as React + Recharts Console
    participant API as FastAPI Backend (:8000)
    participant RT as RouteDelayRuntime
    participant ML as Static & Nowcast .joblib

    U->>FE: Open Console
    FE->>API: GET /health + GET /api/v1/schema + GET /api/v1/analytics/overview
    API-->>FE: Available modes, dynamic ui_fields, and reports/*.csv tables
    U->>FE: Adjust Feature Sliders / Dropdowns
    FE->>API: POST /api/v1/predict/compare
    API->>RT: score_records("static") & score_records("nowcast")
    RT->>ML: predict_proba()
    ML-->>API: Class probabilities & risk delta
    API-->>FE: JSON Response (CORS :5173-:5177)
```

## Primary Endpoints (`backend/app/api/routes/`)
- `GET /health`
- `GET /api/v1/schema`
- `POST /api/v1/predict` (strict anti-leakage HTTP `422`)
- `POST /api/v1/predict/compare`
- `POST /api/v1/triage/batch` & `GET /api/v1/triage/sample`
- `GET /api/v1/analytics/overview`
