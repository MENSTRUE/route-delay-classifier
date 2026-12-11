# backend/AGENTS.md — RouteDelay Classifier API Rules

- **Status:** Terimplementasi & Terverifikasi (`7/7 pytest` lulus pada Windows Python `3.11.9` dengan `scikit-learn==1.6.1`, `scipy==1.17.1`, `lightgbm==4.7.0`, `xgboost==3.2.0`).
- **Dual-Champion Runtime:** `app/inference/model_loader.py` memuat `route_delay_nowcast_champion.joblib` dan `route_delay_static_champion.joblib` sekaligus menyelaraskan kolom fitur terhadap `models/feature_spec.json`.
- **Anti-Leakage:** Wajib menolak setiap kolom ekstra/pasca-kedatangan dengan HTTP `422` (`test_predict_rejects_leakage_field`).
- **CORS:** Pertahankan dukungan port lokal `5173–5177` di `app/core/config.py`.
