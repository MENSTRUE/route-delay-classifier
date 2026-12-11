# Models — RouteDelay Classifier

Model registry lokal yang menyimpan bundel dual-champion dan kontrak inferensi (folder `models/` **tidak pernah di-ignore** oleh Git):

| Berkas | Fungsi | Status |
| :--- | :--- | :--- |
| `route_delay_nowcast_champion.joblib` | Pipeline champion mode `nowcast` (*pre-dispatch*) | Terverifikasi (`7/7 pytest`) |
| `route_delay_static_champion.joblib` | Pipeline champion mode `static` (*schedule-only*) | Terverifikasi (`7/7 pytest`) |
| `feature_spec.json` | Kontrak daftar fitur & tipe input tiap mode | Terverifikasi |
| `class_mapping.json` | Pemetaan ID kelas ke label target | Terverifikasi |
| `model_metadata.json` | Metadata pelatihan & identitas model | Terverifikasi |

## Inferensi Tanpa Training Ulang (PowerShell)
```powershell
.\backend\.venv\Scripts\python.exe -c "import sys; sys.path.insert(0, 'backend'); from app.inference.model_loader import runtime; runtime.load(); m = list(runtime.models.keys())[0]; p = runtime.get_default_payload(m); res, ms = runtime.score_records(m, [p]); print(m, res[0], f'{ms:.2f} ms')"
```

## Verifikasi Checksum SHA-256
```powershell
Get-FileHash models\* -Algorithm SHA256 | Format-Table -AutoSize
```

Pertahankan `scikit-learn==1.6.1`, `scipy==1.17.1`, `lightgbm>=4.5.0`, dan `xgboost>=2.1.0` saat memuat model pada Windows. Lihat [Model Card (ID)](../docs/id/model_card.md) dan [Model Card (EN)](../docs/en/model_card.md).
