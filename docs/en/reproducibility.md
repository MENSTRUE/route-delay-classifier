# Reproducibility, Backup & Disaster Recovery — RouteDelay Classifier

## 1. Verified Environment (Windows PowerShell)
- Python `3.11.9`, `scikit-learn==1.6.1`, `scipy==1.17.1`, `pandas==2.3.3`, `numpy==2.4.6`, `lightgbm==4.7.0`, `xgboost==3.2.0`, `joblib==1.6.0`, `pytest==9.2.0` (`7/7 passed`).
- Frontend: React `18.3.1`, TypeScript `5.6.3`, Tailwind CSS `3.4.15`, Recharts `2.13.3`, Vite `6.4.6` (`npm run build` passed in `3.65s`).

## 2. Backup & Disaster Recovery Playbook
- **Scenario 1 — New Machine Zero-Retraining Recovery:**
  ```powershell
  git clone https://github.com/MENSTRUE/route-delay-classifier.git
  cd route-delay-classifier
  cd backend; python -m venv .venv; .\.venv\Scripts\python.exe -m pip install -r requirements.txt; .\.venv\Scripts\python.exe -m pytest -v; cd ..
  cd frontend; npm install; npm run build; cd ..
  ```
- **Scenario 2 — Corrupted `.joblib` Checkpoint:** Restore from `RouteDelay-Classifier_Day55_v2_artifacts` backup or re-run `notebooks/day55_route_delay_classifier.ipynb`.
- **Local SHA-256 Integrity Check:**
  ```powershell
  Get-FileHash models\* -Algorithm SHA256 | Format-Table -AutoSize
  ```
