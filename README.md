# Day 55/100 — RouteDelay Classifier

Sistem klasifikasi keterlambatan rute logistik pra-pemberangkatan (*pre-dispatch route delay classification*) dengan arsitektur **Dual-Champion (`Static` + `Nowcast`)**, kontrak fitur berbasis skema (`models/feature_spec.json`), validasi penolakan kolom kebocoran pasca-kejadian (*anti-leakage guard* HTTP `422`), layanan inferensi **FastAPI** modular, serta konsol operasional interaktif **React + TypeScript + Tailwind CSS + Recharts**.

> **Navigasi Bahasa & Dokumentasi Lengkap:**
> [Indeks Dokumentasi](docs/README.md) | [Dokumentasi Lengkap Bahasa Indonesia](docs/id/README.md) | [Complete English Documentation](docs/en/README.md) | [Aturan Engineering AI Agent](AGENTS.md)

---

## Pratinjau Visual & Grafik (*Visual Documentation*)

<!-- AUTO_ASSETS_GALLERY_START -->
### Tangkapan Layar Aplikasi (assets/screenshots/)

![RouteDelay Classifier Screenshot 1](assets/screenshots/Screenshot%202026-12-11%20212946.png)
*Tangkapan layar 1 (assets/screenshots/Screenshot 2026-12-11 212946.png).*

![RouteDelay Classifier Screenshot 2](assets/screenshots/Screenshot%202026-12-11%20213002.png)
*Tangkapan layar 2 (assets/screenshots/Screenshot 2026-12-11 213002.png).*

![RouteDelay Classifier Screenshot 3](assets/screenshots/Screenshot%202026-12-11%20213014.png)
*Tangkapan layar 3 (assets/screenshots/Screenshot 2026-12-11 213014.png).*

### Grafik Evaluasi Eksperimen (assets/plots/)

![01_problem_label_unit](assets/plots/01_problem_label_unit.png)
*Grafik eksperimen: assets/plots/01_problem_label_unit.png.*

![02_label_overview](assets/plots/02_label_overview.png)
*Grafik eksperimen: assets/plots/02_label_overview.png.*

![03_search_validation_curves](assets/plots/03_search_validation_curves.png)
*Grafik eksperimen: assets/plots/03_search_validation_curves.png.*

![04_ablation](assets/plots/04_ablation.png)
*Grafik eksperimen: assets/plots/04_ablation.png.*

![05_validation_comparison](assets/plots/05_validation_comparison.png)
*Grafik eksperimen: assets/plots/05_validation_comparison.png.*

![06_test_confusion_matrices](assets/plots/06_test_confusion_matrices.png)
*Grafik eksperimen: assets/plots/06_test_confusion_matrices.png.*

![07_test_per_class](assets/plots/07_test_per_class.png)
*Grafik eksperimen: assets/plots/07_test_per_class.png.*

![08_static_vs_nowcast_ci](assets/plots/08_static_vs_nowcast_ci.png)
*Grafik eksperimen: assets/plots/08_static_vs_nowcast_ci.png.*

![09_error_calibration_importance](assets/plots/09_error_calibration_importance.png)
*Grafik eksperimen: assets/plots/09_error_calibration_importance.png.*

![10_permutation_importance_features](assets/plots/10_permutation_importance_features.png)
*Grafik eksperimen: assets/plots/10_permutation_importance_features.png.*

![11_real_prediction_examples](assets/plots/11_real_prediction_examples.png)
*Grafik eksperimen: assets/plots/11_real_prediction_examples.png.*

![12_pipeline_diagram](assets/plots/12_pipeline_diagram.png)
*Grafik eksperimen: assets/plots/12_pipeline_diagram.png.*

<!-- AUTO_ASSETS_GALLERY_END -->

---

## 1. Identitas Proyek

| Atribut | Nilai Terverifikasi |
| :--- | :--- |
| **Nama Proyek** | RouteDelay Classifier |
| **Seri Portofolio** | 100 Days of Projects — Day 55/100 |
| **Repository GitHub** | `https://github.com/MENSTRUE/route-delay-classifier.git` |
| **Domain Masalah** | Klasifikasi Keterlambatan Rute & Triase Prioritas Pengiriman (*Pre-Dispatch*) |
| **Arsitektur Champion** | Dual-Champion: `route_delay_static_champion.joblib` (*schedule-only*) & `route_delay_nowcast_champion.joblib` (*pre-dispatch nowcast*) |
| **Status Saat Ini** | Prototipe Riset & Aplikasi Full-Stack Lokal Terverifikasi (Phase 0–3 Selesai & Teruji `7/7 pytest` + `vite build`; Deployment Produksi & Sinkronisasi Metrik Detail Lokal Pending) |
| **Bahasa Utama Dokumentasi** | Bahasa Indonesia (dengan padanan setara 1:1 Bahasa Inggris di `docs/en/`) |

---

## 2. Ringkasan Profesional (*Professional Overview*)

**RouteDelay Classifier** memisahkan penilaian risiko keterlambatan rute menjadi dua rezim operasional yang jelas: mode **Static** (mengandalkan fitur jadwal dan karakteristik rute dasar) dan mode **Nowcast** (menggabungkan sinyal kondisi terkini sebelum keberangkatan). Pendekatan *schema-driven* di backend FastAPI membaca langsung `models/feature_spec.json`, `models/class_mapping.json`, dan `models/model_metadata.json` sehingga perubahan kontrak fitur pada fase eksperimen langsung tersinkronisasi ke antarmuka React tanpa hardcoding fitur.

---

## 3. Ringkasan Eksekutif (*Executive Summary*)

* **Artefak Model Terverifikasi di Repository:** Kedua model champion (`models/route_delay_nowcast_champion.joblib` dan `models/route_delay_static_champion.joblib`) beserta `models/feature_spec.json`, `models/class_mapping.json`, dan `models/model_metadata.json` telah tersimpan di repository GitHub (`10.33 MiB` total push artefak riset).
* **Laporan Eksperimen Tersedia di `reports/`:** Mencakup `reports/validation_selection.csv`, `reports/split_summary.csv`, `reports/segment_hierarchy_summary.csv`, `reports/search_nowcast.csv`, dan `reports/search_static.csv` (beserta berkas pendukung lain dari arsip `RouteDelay-Classifier_Day55_v2_artifacts`).
* **Verifikasi Backend (`backend/`):** Seluruh **`7/7 pytest`** lulus (`13.25s`, Python `3.11.9` Windows, `scikit-learn==1.6.1`, `scipy==1.17.1`, `lightgbm==4.7.0`, `xgboost==3.2.0`), membuktikan kedua champion dapat dimuat dan melakukan inferensi nyata serta menolak kolom leakage dengan HTTP `422`.
* **Verifikasi Frontend (`frontend/`):** Build produksi TypeScript + Vite (`tsc -b && vite build`) sukses dalam `3.65s` (`1990 modules transformed`, `0` error).
* **Catatan Transparansi Audit:** Nilai numerik metrik eksperimen (F1, PR-AUC, ROC-AUC, jumlah baris split, dan sumber dataset mentah) di dalam berkas `reports/*.csv` dan `models/*.json` belum dapat dibaca isinya dari sesi audit ini sehingga ditandai `Belum terverifikasi` dan disediakan perintah PowerShell untuk inspeksi/sinkronisasi otomatis langsung dari disk lokal.

---

## 4. Pernyataan Masalah Dunia Nyata (*Real-World Problem Statement*)

Dalam operasional transportasi dan distribusi logistik, keterlambatan rute berdampak berantai pada pemenuhan SLA, antrean bongkar muat gudang, dan biaya penjadwalan ulang armada. Dispatcher membutuhkan sistem klasifikasi keterlambatan yang dapat membedakan risiko struktural jadwal (*Static*) dari lonjakan risiko jangka pendek menjelang keberangkatan (*Nowcast*), sekaligus menjaga agar fitur pasca-kedatangan tidak bocor ke dalam prediksi.

---

## 5. Target Pengguna & Kasus Penggunaan (*Target Users & Use Cases*)

* **Dispatcher & Manajer Operasional Armada:** Membandingkan probabilitas keterlambatan mode *Static* vs *Nowcast* sebelum keberangkatan dan memprioritaskan rute paling berisiko melalui *Dispatch Triage Queue* (Top 5%–50%).
* **Perencana Jaringan & Analis Segmen Rute:** Meninjau ringkasan hierarki segmen (`reports/segment_hierarchy_summary.csv`) serta hasil pencarian hiperparameter (`search_static.csv` dan `search_nowcast.csv`).
* **AI/ML Engineer:** Referensi arsitektur serving *dual-champion* berbasis skema dinamis dengan validasi anti-leakage ketat.

---

## 6. Tujuan & Pertanyaan Penelitian (*Objectives & Research Questions*)

1. **RQ1 (Static vs Nowcast Lift):** Seberapa besar peningkatan performa klasifikasi ketika sinyal *nowcast* pra-pemberangkatan ditambahkan dibandingkan fitur jadwal statis saja?
2. **RQ2 (Struktur Segmen & Hierarki Rute):** Bagaimana kinerja model bervariasi di berbagai segmen rute (`reports/segment_hierarchy_summary.csv`)?
3. **RQ3 (Kontrak Serving & Anti-Leakage):** Bagaimana menyajikan dua model champion berbeda (`static` dan `nowcast`) dalam satu layanan API FastAPI dengan penolakan otomatis terhadap fitur pasca-kejadian?

---

## 7. Ruang Lingkup & Non-Goals (*Scope & Non-Goals*)

* **Dalam Ruang Lingkup (*In-Scope*):**
  * Klasifikasi keterlambatan rute pra-pemberangkatan pada dua mode (`static` dan `nowcast`).
  * Inferensi tunggal, perbandingan *side-by-side* (`nowcast - static`), antrean triase kapasitas (`alert_budget_pct`), dan inspeksi laporan CSV/JSON langsung dari `reports/`.
* **Di Luar Ruang Lingkup (*Non-Goals*):**
  * Tidak melakukan optimasi rute kendaraan dinamis (*VRP / real-time GPS rerouting*).
  * Tidak mencakup autentikasi produksi, TLS publik, integrasi broker pesan (Kafka/RabbitMQ), atau SLA deployment cloud.

---

## 8. Before–Now–Next

| Tahap | Kondisi & Bukti |
| :--- | :--- |
| **Before** | Repository kosong di `MENSTRUE/route-delay-classifier` tanpa struktur standar, artefak model terpisah di arsip (`RouteDelay-Classifier_Day55_v2_artifacts`), dan belum ada layanan API maupun antarmuka operasional. |
| **Now** | Struktur FIXED STANDARD terinisialisasi; notebook `notebooks/day55_route_delay_classifier.ipynb`, 2 champion `.joblib`, metadata JSON, dan laporan CSV tersimpan di GitHub; backend FastAPI lulus `7/7 pytest`; frontend React + Recharts lulus `tsc -b && vite build` (`3.65s`); CORS sudah mendukung port `5173–5177`. |
| **Next** | Menjalankan skrip sinkronisasi metrik & galeri gambar lokal dari `reports/*.csv` dan `assets/plots/`, mengarsipkan 3 tangkapan layar aplikasi live ke `assets/screenshots/`, serta menambahkan Dockerfile dan CI GitHub Actions. |

---

## 9. Status Implementasi Saat Ini (*Current Implementation Status*)

| Komponen / Fase | Status | Bukti Verifikasi |
| :--- | :--- | :--- |
| **Phase 0 — Struktur FIXED STANDARD & Git** | Selesai & Terverifikasi | Push sukses ke `https://github.com/MENSTRUE/route-delay-classifier.git`. |
| **Phase 1 — Notebook, Dual-Champion & Reports** | Selesai & Terarsip | `65` objek (`10.33 MiB`) terunggah ke `models/`, `notebooks/`, `reports/`, `assets/`. Isi metrik rinci perlu diverifikasi lokal. |
| **Phase 2 — Backend FastAPI (`backend/`)** | Selesai & Teruji | `pytest -v`: **`7 passed, 1 warning in 13.25s`** pada Windows Python `3.11.9`. |
| **Phase 3 — Frontend React + Recharts (`frontend/`)** | Selesai & Teruji Build | `tsc -b && vite build` sukses (`3.65s`, `1990 modules transformed`). Pengujian UI live di browser: *perlu arsip screenshot ke `assets/screenshots/`*. |
| **Phase 4 — Deployment Produksi & CI** | Direncanakan (*Planned*) | Belum ada Dockerfile, autentikasi API, maupun pipeline CI. |

---

## 10. Fitur Utama & Tingkat Kematangan (*Key Features & Feature Maturity*)

| Fitur | Lokasi | Tingkat Kematangan |
| :--- | :--- | :--- |
| Dual-champion model loading (`nowcast` & `static`) + deteksi fitur otomatis | `backend/app/inference/model_loader.py` | Terverifikasi (`pytest`) |
| Schema introspection endpoint (`GET /api/v1/schema`) | `backend/app/api/routes/routes.py` | Terverifikasi (`pytest`) |
| Single-mode prediction & strict anti-leakage guard (`POST /api/v1/predict`, HTTP `422`) | `backend/app/schemas/route_delay.py`, `backend/app/inference/model_loader.py` | Terverifikasi (`pytest`) |
| Side-by-side Static vs Nowcast comparison (`POST /api/v1/predict/compare`) | `backend/app/services/route_service.py` | Terverifikasi (`pytest`) |
| Capacity-budgeted dispatch triage queue & CSV export (`POST /api/v1/triage/batch`, `GET /api/v1/triage/sample`) | `backend/app/services/route_service.py`, `frontend/src/pages/RouteDelayConsole.tsx` | Terverifikasi (`pytest` & `vite build`) |
| Dynamic report inspector (`GET /api/v1/analytics/overview`) | `backend/app/services/route_service.py`, `frontend/src/pages/RouteDelayConsole.tsx` | Terverifikasi (`pytest` & `vite build`) |

---

## 11. Arsitektur Sistem (*System Architecture*)

```mermaid
flowchart LR
    subgraph Artifacts["Phase 1: Verified Research Artifacts"]
        M1["models/route_delay_static_champion.joblib"]
        M2["models/route_delay_nowcast_champion.joblib"]
        SPEC["models/feature_spec.json\nclass_mapping.json\nmodel_metadata.json"]
        REP["reports/*.csv & *.json"]
    end

    subgraph Runtime["Phase 2 & 3: Local Full-Stack Application"]
        M1 --> RT["RouteDelayRuntime\n(FastAPI :8000)"]
        M2 --> RT
        SPEC --> RT
        REP --> SVC["RouteDelayService"]
        RT --> SVC
        SVC -->|"REST JSON (CORS :5173-:5177)"| UI["React + Tailwind + Recharts\nDual-Mode Simulator | Triage Queue | Audit"]
    end
```

---

## 12. Alur Kerja End-to-End (*End-to-End Workflow*)

1. **Eksperimen & Ekspor (`notebooks/day55_route_delay_classifier.ipynb`):** Audit data, pemisahan temporal/segmen, pencarian hiperparameter (`search_static.csv`, `search_nowcast.csv`), pemilihan champion (`validation_selection.csv`), dan ekspor dua pipeline `.joblib` + metadata JSON.
2. **Startup Serving (`backend/app/main.py`):** `RouteDelayRuntime.load()` memuat `route_delay_nowcast_champion.joblib`, `route_delay_static_champion.joblib`, `feature_spec.json`, `class_mapping.json`, dan `model_metadata.json` sekali saat startup.
3. **Interaksi Operasional (`frontend/src/pages/RouteDelayConsole.tsx`):** UI mengambil kontrak fitur via `GET /api/v1/schema`, merender kontrol slider/dropdown secara dinamis, menjalankan `POST /api/v1/predict/compare` secara *debounced* (`130 ms`), memeringkat antrean rute di tab *Dispatch Triage Queue*, serta menyajikan seluruh tabel CSV di tab *Model & Report Audit*.

---

## 13. Sumber Dataset & Provenance (*Dataset Sources & Provenance*)

- **Dataset Asli (Paket `9.85 GB`, `PACKAGE_CRC_PASS`):**
  1. **MTA NYCT Bus GTFS-RT** (format `parquet`, cakupan `2?4 Nov 2026`) ? [MTA Developer Resources](https://new.mta.info/developers) | [MTA Bus Time GTFS-RT](https://bustime.mta.info/wiki/Developers/GTFSRt).
  2. **England GTFS** (versi snapshot `20250901`) ? [UK DfT Bus Open Data Service (BODS)](https://data.bus-data.dft.gov.uk/).
- **Kebijakan Penyimpanan:** Sesuai standar FIXED STANDARD, data mentah (`9.85 GB`) tidak disimpan di dalam folder `datasets/` pada GitHub. Rincian lengkap prosedur perolehan ulang tersedia pada [Dataset Provenance (ID)](docs/id/dataset_provenance.md) dan [Dataset Provenance (EN)](docs/en/dataset_provenance.md).

---

## 14. Lisensi Dataset & Atribusi (*Dataset Licensing & Attribution*)

- **Lisensi Dataset:** Mengikuti ketentuan data terbuka masing-masing penyedia resmi ? **MTA Developer Terms / Open Data** ([new.mta.info/developers](https://new.mta.info/developers)) dan **UK Open Government Licence v3.0 (OGL v3.0)** pada portal BODS ([data.bus-data.dft.gov.uk](https://data.bus-data.dft.gov.uk/)).
- **Lisensi Kode Repository:** [MIT License](LICENSE).
---

## 15. Discovery & Audit Dataset (*Dataset Discovery & Audit*)

* **Bukti Audit di Repository:** Ringkasan hierarki segmen dan split tersedia secara lokal pada `reports/segment_hierarchy_summary.csv` dan `reports/split_summary.csv`.
* **Status Nilai Numerik:** *Belum terverifikasi pada sesi ini* (isi tabel CSV tidak dibaca langsung). Gunakan tab **Model & Report Audit** di aplikasi atau perintah PowerShell pada Seksi 36 untuk memeriksa angka aktualnya.

---

## 16. Definisi Label / Kelas (*Label / Class Definitions*)

* **Sumber Kebenaran:** Pemetaan ID kelas ke label manusiawi didefinisikan secara resmi di `models/class_mapping.json` dan dibaca otomatis oleh `RouteDelayRuntime._parse_class_mapping()`.
* **Skor Risiko Keterlambatan (`delay_risk_score`):** Untuk klasifikasi biner, backend mengambil probabilitas kelas positif `proba[1]`; untuk multikelas, backend menghitung `1.0 - proba[0]` sebagai probabilitas total terjadinya keterlambatan.

---

## 17. Pembersihan Data & Preprocessing (*Data Cleaning & Preprocessing*)

* **Kontrak Fitur:** Didefinisikan di `models/feature_spec.json` untuk masing-masing mode (`static` dan `nowcast`).
* **Preprocessing Inferensi:** Seluruh transformasi preprocessing terenkapsulasi di dalam pipeline `.joblib` masing-masing champion; `model_loader.py` menyelaraskan urutan kolom fitur secara ketat sesuai `feature_names_in_` / `feature_spec.json` dan mengonversi tipe numerik vs kategorikal sebelum memanggil `predict_proba()`.

---

## 18. Pembagian Dataset & Distribusi Sampel (*Dataset Split & Sample Distribution*)

* **Sumber Kebenaran:** `reports/split_summary.csv` (sudah terunggah di repository).
* **Nilai Split Aktual:** *Belum terverifikasi pada sesi ini* — baca langsung `reports/split_summary.csv` agar tidak ada angka yang dikarang.

---

## 19. Audit Duplikasi & Kebocoran Data (*Duplicate / Leakage Assessment*)

* **Anti-Leakage di Level API (Terverifikasi via `pytest`):** `RouteDelayRuntime.score_records()` menolak setiap field ekstra atau kolom pasca-kejadian (diuji dengan `actual_arrival_delay_min` pada `test_predict_rejects_leakage_field`) dengan HTTP `422 Unprocessable Entity`, dan skema Pydantic menegakkan `ConfigDict(extra="forbid")`.
* **Anti-Leakage di Level Notebook/Data:** Rincian pemeriksaan duplikasi dan pemisahan fitur *static* vs *nowcast* merujuk pada `notebooks/day55_route_delay_classifier.ipynb` (*belum diaudit baris-per-baris dari sesi ini*).

---

## 20. Arsitektur Model (*Model Architecture*)

Repository menyimpan dua bundel model terlatih dalam format `joblib`:
1. `models/route_delay_static_champion.joblib`: Model champion untuk prediksi keterlambatan berbasis fitur jadwal/rute statis.
2. `models/route_delay_nowcast_champion.joblib`: Model champion untuk prediksi *pre-dispatch nowcast*.

Kompatibilitas pustaka terverifikasi mendukung pipeline `scikit-learn==1.6.1`, `lightgbm==4.7.0`, dan `xgboost==3.2.0`. Detail tipe estimator dan hiperparameter pemenang tercatat di `models/model_metadata.json`.

---

## 21. Desain Eksperimen & Baseline (*Experiment Design & Baselines*)

Eksperimen membandingkan kandidat model secara terpisah untuk dua jalur (*tracks*):
* Jalur pencarian *Static*: tercatat di `reports/search_static.csv`.
* Jalur pencarian *Nowcast*: tercatat di `reports/search_nowcast.csv`.
* Ringkasan seleksi validasi lintas kandidat: tercatat di `reports/validation_selection.csv`.

---

## 22. Konfigurasi Pelatihan (*Training Configuration*)

* **Notebook Pelatihan:** `notebooks/day55_route_delay_classifier.ipynb`.
* **Seed, Hyperparameter & Hardware Pelatihan:** Tercatat pada `models/model_metadata.json` dan sel konfigurasi notebook (*belum dibaca langsung pada sesi audit ini*).

---

## 23. Logika Seleksi Champion (*Champion Model Selection Logic*)

Kriteria seleksi resmi dan perbandingan kandidat antar mode tercatat pada `reports/validation_selection.csv` serta `models/model_metadata.json`. Kedua mode (*Static* dan *Nowcast*) dipertahankan berdampingan agar operasional tetap memiliki fallback jika sinyal *nowcast* tidak tersedia.

---

## 24. Metrik Validasi (*Validation Metrics*)

* **Sumber Kebenaran:** `reports/validation_selection.csv`, `reports/search_static.csv`, `reports/search_nowcast.csv`.
* **Status Audit:** *Belum diekstrak ke tabel Markdown pada sesi ini* karena isi berkas CSV berada di mesin lokal/GitHub dan tidak tersedia di sandbox. Jalankan perintah inspeksi PowerShell pada Seksi 36 untuk menampilkan nilai eksaknya.

---

## 25. Metrik Held-Out Test (*Final Held-Out Test Metrics*)

* **Status:** *Belum terverifikasi pada sesi ini* — periksa berkas evaluasi test di `reports/` dan `models/model_metadata.json`.

---

## 26. Metrik Per-Kelas & Confusion Matrix (*Per-Class Metrics & Confusion Matrix*)

* **Status:** *Belum terverifikasi pada sesi ini* — rujuk laporan evaluasi di `reports/` dan grafik confusion matrix (jika diekspor) di `assets/plots/`.

---

## 27. Analisis Error & Interpretasi Hasil (*Error Analysis & Results Interpretation*)

* **Sumber Kebenaran:** `reports/segment_hierarchy_summary.csv` memuat ringkasan performa per segmen hierarki rute. Interpretasi operasional didukung oleh fitur *Static vs Nowcast Side-by-Side Comparison* di konsol UI untuk melihat selisih risiko (`nowcast_minus_static_risk`) pada rute yang sama.

---

## 28. Artefak Model & Kontrak Inferensi (*Model Artifacts & Inference Contracts*)

| Berkas | Peran | Status |
| :--- | :--- | :--- |
| `models/route_delay_nowcast_champion.joblib` | Bundel model champion mode `nowcast` | Terverifikasi dimuat & lolos `pytest` |
| `models/route_delay_static_champion.joblib` | Bundel model champion mode `static` | Terverifikasi dimuat & lolos `pytest` |
| `models/feature_spec.json` | Kontrak daftar fitur & tipe (`numeric`/`categorical`) | Terverifikasi dibaca oleh `/api/v1/schema` |
| `models/class_mapping.json` | Pemetaan ID kelas ke label output | Terverifikasi dibaca oleh `RouteDelayRuntime` |
| `models/model_metadata.json` | Metadata pelatihan & identitas champion | Terverifikasi dibaca oleh `/api/v1/analytics/overview` |

*Checksum SHA-256 lokal dapat diverifikasi kapan saja dengan `Get-FileHash models\* -Algorithm SHA256`.*

---

## 29. Kemampuan Backend & API (*Backend & API Capabilities*)

Backend **FastAPI** (`backend/app/`) menyediakan 7 endpoint teruji (`7/7 pytest`):

| Method & Endpoint | Fungsi | Kode Status |
| :--- | :--- | :--- |
| `GET /health` | Status model loaded, daftar mode (`nowcast`, `static`), jumlah fitur, jumlah kelas | `200` |
| `GET /api/v1/schema` | Mengembalikan `ui_fields`, `feature_names`, `classes`, `feature_spec`, `model_metadata` | `200`, `503` |
| `POST /api/v1/predict` | Prediksi 1 rute pada mode `nowcast` atau `static`; menolak leakage/field tak dikenal | `200`, `422`, `503` |
| `POST /api/v1/predict/compare` | Prediksi serentak `static` vs `nowcast` beserta `nowcast_minus_static_risk` | `200`, `422`, `503` |
| `POST /api/v1/triage/batch` | Peringkat hingga 200 rute dengan anggaran alert `alert_budget_pct` (`1..100%`) | `200`, `422`, `503` |
| `GET /api/v1/triage/sample` | Menjalankan triase pada batch sampel (memprioritaskan CSV contoh jika tersedia) | `200`, `503` |
| `GET /api/v1/analytics/overview` | Membaca seluruh `reports/*.csv` (maks 200 baris/file) & `reports/*.json` | `200` |

---

## 30. Frontend & Alur Pengguna (*Frontend & User Workflow*)

Dibangun dengan **React 18 + TypeScript Strict + Tailwind CSS + Recharts + Lucide Icons** (`frontend/`, 0 emoji):
1. **Tab 1 — Dual-Mode Simulator:** Toggle cepat `NOWCAST` vs `STATIC`, slider & dropdown fitur otomatis dari `feature_spec.json`, kartu perbandingan **Static vs Nowcast vs Delta**, dan grafik batang probabilitas kelas (Recharts).
2. **Tab 2 — Dispatch Triage Queue:** Slider anggaran alert (`Top 5%–50%`), grafik batang distribusi skor risiko rute, tabel rute berperingkat dengan badge `DISPATCH ALERT`, tombol *Reload Sample Batch*, dan *Export CSV*.
3. **Tab 3 — Model & Report Audit:** Inspektor tabel interaktif untuk seluruh berkas `reports/*.csv`.

---

## 31. Struktur Repository Aktual (*Actual Repository Structure*)

```text
route-delay-classifier/
├── README.md
├── AGENTS.md
├── LICENSE
├── .gitignore
├── .env.example
├── notebooks/
│   ├── README.md
│   └── day55_route_delay_classifier.ipynb
├── models/
│   ├── README.md
│   ├── class_mapping.json
│   ├── feature_spec.json
│   ├── model_metadata.json
│   ├── route_delay_nowcast_champion.joblib
│   └── route_delay_static_champion.joblib
├── reports/
│   ├── README.md
│   ├── search_nowcast.csv
│   ├── search_static.csv
│   ├── segment_hierarchy_summary.csv
│   ├── split_summary.csv
│   ├── validation_selection.csv
│   └── (berkas laporan riset lainnya dari arsip Day 55)
├── assets/
│   ├── README.md
│   ├── plots/
│   ├── examples/
│   ├── screenshots/
│   └── diagrams/
├── backend/
│   ├── README.md
│   ├── AGENTS.md
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py
│   │   ├── api/routes/{health.py,routes.py}
│   │   ├── core/{config.py,logging.py}
│   │   ├── inference/model_loader.py
│   │   ├── schemas/route_delay.py
│   │   └── services/route_service.py
│   └── tests/test_api.py
├── frontend/
│   ├── README.md
│   ├── AGENTS.md
│   ├── index.html, package.json, postcss.config.js, tailwind.config.js, tsconfig.json, vite.config.ts
│   └── src/
│       ├── App.tsx, main.tsx, vite-env.d.ts
│       ├── pages/RouteDelayConsole.tsx
│       ├── services/api.ts
│       ├── styles/index.css
│       └── types/routeDelay.ts
├── docs/
│   ├── README.md
│   ├── id/                            # 11 dokumen lengkap Bahasa Indonesia
│   └── en/                            # 11 dokumen lengkap Bahasa Inggris (setara 1:1)
└── scripts/
    ├── README.md
    └── run_dev.ps1
```

---

## 32. Persyaratan Hardware & Software (*Hardware / Software Requirements*)

* **Inferensi & Full-Stack Lokal (Terverifikasi):** Windows 10/11 (PowerShell 5.1+ / 7+), Python `3.11.9`, `scikit-learn==1.6.1`, `scipy==1.17.1`, `pandas==2.3.3`, `numpy==2.4.6`, `lightgbm==4.7.0`, `xgboost==3.2.0`, `joblib==1.6.0`, Node.js `18+` & npm `9+`, serta Git.

---

## 33. Instalasi & Setup Environment (*Installation & Environment Setup — Windows PowerShell*)

```powershell
# 1. Clone repository
git clone https://github.com/MENSTRUE/route-delay-classifier.git
cd route-delay-classifier

# 2. Setup Backend Python Virtual Environment
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
cd ..

# 3. Setup Frontend Node Dependencies
cd frontend
npm install
cd ..
```

---

## 34. Cara Menjalankan & Contoh Perintah (*How to Run & Example Commands*)

### A. Inferensi Python Tanpa Training Ulang
```powershell
.\backend\.venv\Scripts\python.exe -c "import sys; sys.path.insert(0, 'backend'); from app.inference.model_loader import runtime; runtime.load(); m = list(runtime.models.keys())[0]; payload = runtime.get_default_payload(m); res, ms = runtime.score_records(m, [payload]); print(m, res[0], f'{ms:.2f} ms')"
```

### B. Menjalankan Aplikasi Full-Stack (Backend `:8000` + Frontend `:5173`)
```powershell
# Opsi 1: Otomatis via skrip (membuka 2 jendela PowerShell tanpa Activate.ps1)
.\scripts\run_dev.ps1

# Opsi 2: Manual di 2 terminal terpisah
# Terminal 1:
cd backend; .\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
# Terminal 2:
cd frontend; npm run dev
```

### C. Cek Kesehatan & Skema API (`PowerShell`)
```powershell
Invoke-RestMethod -Uri "http://localhost:8000/health"
Invoke-RestMethod -Uri "http://localhost:8000/api/v1/schema"
```

---

## 35. Pengujian End-to-End (*End-to-End Testing*)

* **Backend Automated Tests (Terverifikasi):**
  ```powershell
  cd backend
  .\.venv\Scripts\python.exe -m pytest -v
  ```
  *Hasil Terverifikasi (Windows, Python `3.11.9`):* **`7 passed, 1 warning in 13.25s`** (`test_health_endpoint`, `test_schema_endpoint`, `test_predict_all_loaded_modes`, `test_predict_rejects_leakage_field`, `test_compare_modes_endpoint`, `test_triage_sample_endpoint`, `test_analytics_overview`).
* **Frontend TypeScript & Build (Terverifikasi):**
  ```powershell
  cd frontend
  npm run build
  ```
  *Hasil Terverifikasi:* **`1990 modules transformed`**, `dist/index.html` (`0.85 kB`), `dist/assets/index-Cmp_a_3b.css` (`14.53 kB`), `dist/assets/index-DR5GNJW6.js` (`565.58 kB`) dalam `3.65s`.

---

## 36. Reproducibility, Backup & Disaster Recovery (*Reproducibility & Experiment Lineage*)

* **Verifikasi Checksum Model Lokal (PowerShell):**
  ```powershell
  Get-FileHash models\* -Algorithm SHA256 | Format-Table -AutoSize
  ```
* **Inspeksi Metrik Laporan Lokal (PowerShell):**
  ```powershell
  Get-Content models\model_metadata.json
  Import-Csv reports\validation_selection.csv | Format-Table -AutoSize
  Import-Csv reports\split_summary.csv | Format-Table -AutoSize
  ```
* Panduan lengkap backup dan *Disaster Recovery Playbook* tersedia di [Reproducibility & Recovery (ID)](docs/id/reproducibility.md) dan [Reproducibility & Recovery (EN)](docs/en/reproducibility.md).

---

## 37. Kesiapan & Panduan Deployment (*Deployment Readiness & Guidance*)

Status saat ini: **Local Full-Stack Research Prototype (Belum Production-Ready)**. Lihat [Panduan Deployment (ID)](docs/id/deployment.md) untuk daftar `.env`, keamanan, dan *production readiness checklist*.

---

## 38. Keamanan, Privasi & Penanganan Data (*Security, Privacy & Data Handling*)

* **Keamanan Pickle (`.joblib`):** Muat `route_delay_nowcast_champion.joblib` dan `route_delay_static_champion.joblib` hanya dari direktori repository tepercaya yang terverifikasi SHA-256-nya.
* **Validasi Input Ketat:** Skema Pydantic melarang field ekstra (`extra="forbid"`) dan `RouteDelayRuntime` menolak fitur di luar `feature_spec.json` dengan HTTP `422`.

---

## 39. Keterbatasan yang Diketahui (*Known Limitations*)

1. **Audit Metrik & Dataset Mentah Belum Tersinkronisasi Otomatis:** Angka metrik rinci di `reports/*.csv` dan provenance dataset mentah di notebook belum terbaca langsung pada saat penyusunan dokumentasi awal ini sehingga ditandai *Belum terverifikasi* hingga skrip sinkronisasi lokal dijalankan.
2. **Bukti Tangkapan Layar Browser:** Tangkapan layar UI live belum tersimpan di `assets/screenshots/` pada saat audit ini.
3. **Fallback Sampel Sintetis:** Jika tidak ditemukan berkas CSV contoh yang kolomnya cocok dengan fitur model di `assets/examples/` atau `reports/`, endpoint `/api/v1/triage/sample` membuat variasi deterministik di sekitar nilai default fitur.

---

## 40. Batas Klaim (*Claim Boundaries*)

* **Terverifikasi:** Struktur FIXED STANDARD, keberadaan 2 champion `.joblib` + 3 file kontrak JSON di `models/`, keberadaan laporan CSV di `reports/`, **`7/7 pytest`** lulus, **`vite build`** sukses (`3.65s`), dan penolakan leakage HTTP `422`.
* **TIDAK Diklaim:** Nilai metrik akurasi/F1/AUC spesifik sebelum dibaca dari `reports/`, kalibrasi probabilitas produksi, ekspor ONNX, atau kesiapan SLA produksi.

---

## 41. Roadmap & Prioritas Perbaikan (*Roadmap & Improvement Priorities*)

| Prioritas | Deliverable | Kriteria Penerimaan (*Acceptance Criteria*) |
| :--- | :--- | :--- |
| **P0** | Sinkronisasi metrik `reports/*.csv` & `models/*.json` + arsip 3 screenshot live ke `assets/screenshots/` | Seluruh tabel metrik terisi angka aktual dan gambar tampil di GitHub `README.md`. |
| **P1** | Uji E2E browser (Playwright) untuk ketiga tab (`Simulator`, `Queue`, `Audit`) | Seluruh skenario interaksi UI lulus otomatis. |
| **P2** | Kontainerisasi `Dockerfile` + `docker-compose.yml` + GitHub Actions CI | `pytest` dan `npm run build` berjalan otomatis pada setiap push/PR. |

---

## 42. Troubleshooting

* **Frontend terbuka di port `5174`–`5177` dan tampil `API OFFLINE`:** Pastikan backend berjalan di port `8000` (`Invoke-RestMethod http://localhost:8000/health`) dan `CORS_ORIGINS` mencakup port Vite yang aktif (`5173–5177` sudah aktif di `backend/app/core/config.py`).
* **`Unable to connect to the remote server` saat cek `/health`:** Jalankan `.\scripts\run_dev.ps1` dari root repository dan tunggu pesan `Application startup complete.` di jendela backend.
* **`AttributeError: _RemainderColsList` atau `DLL load failed` pada `_ufuncs`:** Pastikan menggunakan pin versi `scikit-learn==1.6.1` dan `scipy==1.17.1` dari `backend/requirements.txt`.

---

## 43. FAQ

* **Mengapa proyek ini memiliki dua model champion (`static` dan `nowcast`)?** Mode `static` melayani perencanaan jadwal jauh sebelum keberangkatan, sedangkan mode `nowcast` menangkap sinyal risiko jangka pendek tepat sebelum *dispatch*; keduanya dapat dibandingkan langsung di UI.
* **Apakah perlu training ulang untuk menjalankan aplikasi?** Tidak. Kedua model `.joblib` sudah tersedia di `models/` dan langsung dimuat oleh FastAPI.

---

## 44. Lisensi & Atribusi Pihak Ketiga (*License & Third-Party Attribution*)

* **Kode Repository:** [MIT License](LICENSE) — Copyright (c) 2026 Wafa Bila Syaefurokhman.
* **Pustaka Pihak Ketiga:** FastAPI (MIT), scikit-learn (BSD-3-Clause), LightGBM (MIT), XGBoost (Apache-2.0), React (MIT), Tailwind CSS (MIT), Recharts (MIT), Lucide Icons (ISC).

---

## 45. Referensi & Dokumentasi Tambahan (*References & Additional Documentation*)

* **Bahasa Indonesia (`docs/id/`):** [Ringkasan](docs/id/README.md) · [Dataset & Provenance](docs/id/dataset_provenance.md) · [Metodologi](docs/id/methodology.md) · [Eksperimen](docs/id/experiments.md) · [Model Card](docs/id/model_card.md) · [Evaluasi](docs/id/evaluation.md) · [Arsitektur](docs/id/architecture.md) · [Reproducibility & Recovery](docs/id/reproducibility.md) · [Deployment](docs/id/deployment.md) · [Keterbatasan](docs/id/limitations.md) · [Troubleshooting](docs/id/troubleshooting.md)
* **English (`docs/en/`):** [Overview](docs/en/README.md) · [Dataset & Provenance](docs/en/dataset_provenance.md) · [Methodology](docs/en/methodology.md) · [Experiments](docs/en/experiments.md) · [Model Card](docs/en/model_card.md) · [Evaluation](docs/en/evaluation.md) · [Architecture](docs/en/architecture.md) · [Reproducibility & Recovery](docs/en/reproducibility.md) · [Deployment](docs/en/deployment.md) · [Limitations](docs/en/limitations.md) · [Troubleshooting](docs/en/troubleshooting.md)
* **Dokumentasi Komponen:** [notebooks](notebooks/README.md) · [models](models/README.md) · [reports](reports/README.md) · [assets](assets/README.md) · [backend](backend/README.md) · [frontend](frontend/README.md) · [scripts](scripts/README.md) · [docs](docs/README.md)
