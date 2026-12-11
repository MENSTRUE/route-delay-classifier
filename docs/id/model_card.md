# Model Card — RouteDelay Classifier (Static + Nowcast Dual-Champion)

## 1. Identitas Model
- **Artefak:** `models/route_delay_nowcast_champion.joblib` dan `models/route_delay_static_champion.joblib`.
- **Kontrak & Metadata:** `models/feature_spec.json`, `models/class_mapping.json`, `models/model_metadata.json`.
- **Kompatibilitas Runtime Terverifikasi:** Python `3.11.9`, `scikit-learn==1.6.1`, `scipy==1.17.1`, `lightgbm==4.7.0`, `xgboost==3.2.0`, `joblib==1.6.0` (`7/7 pytest` lulus).

## 2. Intended Use & Out-of-Scope
- **Intended Use:** Klasifikasi risiko keterlambatan rute pra-pemberangkatan dan penyusunan antrean *dispatch alert* berbasis kapasitas harian.
- **Out-of-Scope:** Bukan sistem kendali otonom penjadwalan armada dan tidak mengklaim probabilitas terkalibrasi tanpa audit kalibrasi tambahan.

## 3. Performa, Checksum & Keamanan
- **Metrik Validasi/Test:** Merujuk pada `reports/validation_selection.csv` dan `models/model_metadata.json` (*belum diekstrak ke teks pada sesi ini*).
- **Keamanan Pickle:** Muat `.joblib` hanya dari direktori repository tepercaya yang telah diverifikasi hash SHA-256-nya (`Get-FileHash models\* -Algorithm SHA256`).
