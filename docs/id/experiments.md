# Desain Eksperimen & Pencarian Model — RouteDelay Classifier

## 1. Struktur Eksperimen Dual-Track
Eksperimen pada `notebooks/day55_route_delay_classifier.ipynb` menjalankan pencarian model terpisah untuk dua jalur operasional:
- **Jalur Static:** Hasil sapuan kandidat dan hiperparameter tersimpan di `reports/search_static.csv`.
- **Jalur Nowcast:** Hasil sapuan kandidat dan hiperparameter tersimpan di `reports/search_nowcast.csv`.
- **Seleksi Validasi:** Ringkasan pemilihan model pemenang tercatat di `reports/validation_selection.csv`.

## 2. Status Audit Angka Eksperimen
Nilai numerik detail dari ketiga berkas CSV tersebut ditandai *Belum terverifikasi pada sesi ini*; jalankan perintah PowerShell di bawah dari root repository untuk menampilkannya secara langsung:
```powershell
Import-Csv reports\validation_selection.csv | Format-Table -AutoSize
```
