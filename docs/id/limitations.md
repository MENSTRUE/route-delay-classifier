# Keterbatasan & Batas Klaim — RouteDelay Classifier

1. **Nilai Metrik & Provenance Belum Diekstrak Otomatis:** Isi berkas `reports/*.csv` dan sumber dataset mentah pada notebook perlu disinkronisasi secara lokal sebelum memublikasikan klaim metrik spesifik.
2. **Tangkapan Layar UI Live:** Belum terarsip di `assets/screenshots/` saat audit ini dibuat.
3. **Fallback Sampel Triase:** Bila belum ada berkas CSV sampel dengan kolom yang cocok, `/api/v1/triage/sample` menghasilkan variasi deterministik di sekitar nilai default fitur.
4. **Kesiapan Produksi:** Aplikasi adalah prototipe riset lokal dan belum dilengkapi autentikasi, rate limiting, maupun CI/CD.
