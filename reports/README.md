# Reports — RouteDelay Classifier

Menyimpan laporan eksperimen nyata dari arsip `RouteDelay-Classifier_Day55_v2_artifacts`, termasuk:
- `validation_selection.csv`: Ringkasan seleksi champion lintas kandidat.
- `search_nowcast.csv` & `search_static.csv`: Hasil pencarian hiperparameter mode `nowcast` dan `static`.
- `split_summary.csv`: Distribusi sampel lintas split pelatihan, validasi, dan evaluasi.
- `segment_hierarchy_summary.csv`: Ringkasan performa berdasarkan hierarki segmen rute.

Seluruh berkas CSV dan JSON di folder ini disajikan secara otomatis oleh endpoint `GET /api/v1/analytics/overview` dan dapat ditelusuri melalui tab **Model & Report Audit** di konsol frontend.
