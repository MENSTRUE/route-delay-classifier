# Metodologi & Feature Engineering — RouteDelay Classifier

## 1. Pemisahan Dua Rezim Prediksi (`Static` vs `Nowcast`)
- **Mode `static` (`models/route_delay_static_champion.joblib`):** Mengestimasi risiko keterlambatan menggunakan fitur jadwal dan atribut rute statis saja (*schedule-only*).
- **Mode `nowcast` (`models/route_delay_nowcast_champion.joblib`):** Menggabungkan sinyal kondisi terkini sebelum keberangkatan (*pre-dispatch*) untuk deteksi keterlambatan jangka pendek.

## 2. Kontrak Fitur & Anti-Leakage
- Daftar resmi fitur dan tipe (`numeric` / `categorical`) untuk kedua mode didefinisikan pada `models/feature_spec.json`.
- Pemetaan kelas target disimpan pada `models/class_mapping.json`.
- Di lapisan inferensi (`backend/app/inference/model_loader.py`), setiap kolom ekstra atau atribut pasca-kedatangan (seperti `actual_arrival_delay_min`) ditolak secara otomatis dengan HTTP `422`.
