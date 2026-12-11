# Methodology & Feature Engineering — RouteDelay Classifier

## 1. Dual Prediction Regimes (`Static` vs `Nowcast`)
- **`static` Mode (`models/route_delay_static_champion.joblib`):** Estimates route delay risk strictly from schedule and static route attributes (*schedule-only*).
- **`nowcast` Mode (`models/route_delay_nowcast_champion.joblib`):** Incorporates pre-dispatch near-real-time signals for short-horizon delay classification.

## 2. Feature Contract & Anti-Leakage
- Official feature lists and types (`numeric` / `categorical`) for both modes are declared in `models/feature_spec.json`.
- Target class mappings are stored in `models/class_mapping.json`.
- At inference time (`backend/app/inference/model_loader.py`), any unknown or post-arrival field (such as `actual_arrival_delay_min`) is strictly rejected with HTTP `422`.
