# Evaluasi & Analisis Segmen — RouteDelay Classifier

## 1. Artefak Evaluasi Tersedia
- `reports/split_summary.csv`: Ringkasan komposisi split data.
- `reports/validation_selection.csv`: Metrik validasi pembanding antar kandidat model.
- `reports/segment_hierarchy_summary.csv`: Evaluasi performa berdasarkan hierarki segmen rute.

## 2. Transparansi Evaluasi
Seluruh angka metrik detail (F1, PR-AUC, ROC-AUC, confusion matrix) ditandai *Belum terverifikasi pada sesi ini* agar tidak ada angka yang dikarang. Jalankan aplikasi lokal dan buka tab **Model & Report Audit** atau jalankan `Import-Csv reports\segment_hierarchy_summary.csv | Format-Table -AutoSize` untuk meninjau hasil aktualnya.
