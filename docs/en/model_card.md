# Model Card — RouteDelay Classifier (Static + Nowcast Dual-Champion)

## 1. Model Identity
- **Artifacts:** `models/route_delay_nowcast_champion.joblib` and `models/route_delay_static_champion.joblib`.
- **Contracts & Metadata:** `models/feature_spec.json`, `models/class_mapping.json`, `models/model_metadata.json`.
- **Verified Serving Runtime:** Python `3.11.9`, `scikit-learn==1.6.1`, `scipy==1.17.1`, `lightgbm==4.7.0`, `xgboost==3.2.0`, `joblib==1.6.0` (`7/7 pytest` passed).

## 2. Intended Use & Out-of-Scope
- **Intended Use:** Pre-dispatch route delay classification and capacity-budgeted dispatch alert prioritization.
- **Out-of-Scope:** Not an autonomous fleet scheduling controller and does not claim calibrated probabilities without dedicated calibration verification.

## 3. Performance, Checksums & Security
- **Validation/Test Metrics:** Refer to `reports/validation_selection.csv` and `models/model_metadata.json` (*not extracted into prose during this session*).
- **Pickle Security:** Load `.joblib` artifacts exclusively from SHA-256 verified repository paths (`Get-FileHash models\* -Algorithm SHA256`).
