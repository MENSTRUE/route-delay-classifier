# Experiment Design & Model Search — RouteDelay Classifier

## 1. Dual-Track Experiment Structure
Experiments in `notebooks/day55_route_delay_classifier.ipynb` run separate model searches across two operational tracks:
- **Static Track:** Candidate sweep and hyperparameter logs stored in `reports/search_static.csv`.
- **Nowcast Track:** Candidate sweep and hyperparameter logs stored in `reports/search_nowcast.csv`.
- **Validation Selection:** Champion selection summary recorded in `reports/validation_selection.csv`.

## 2. Experiment Metrics Audit Status
Exact numeric values from these CSV logs are marked *Not yet verified in this session*; inspect them directly from the repository root using PowerShell:
```powershell
Import-Csv reports\validation_selection.csv | Format-Table -AutoSize
```
