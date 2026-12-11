# AGENTS.md — Operational Engineering Rules (RouteDelay Classifier, Day 55/100)

Panduan operasional baku untuk AI coding agent dan contributor pada `https://github.com/MENSTRUE/route-delay-classifier.git`.

## 1. Source-of-Truth Priority
1. Artefak & laporan eksperimen nyata di `reports/` (`validation_selection.csv`, `split_summary.csv`, `segment_hierarchy_summary.csv`, `search_nowcast.csv`, `search_static.csv`) dan `notebooks/day55_route_delay_classifier.ipynb`.
2. Kontrak & model di `models/` (`route_delay_nowcast_champion.joblib`, `route_delay_static_champion.joblib`, `feature_spec.json`, `class_mapping.json`, `model_metadata.json`).
3. Implementasi aplikasi aktual di `backend/app/`, `backend/tests/test_api.py`, dan `frontend/src/`.
4. Dokumentasi di `README.md`, `docs/id/*.md`, `docs/en/*.md`, dan README komponen.

## 2. Filesystem Invariants & Model Integrity
- Pertahankan struktur FIXED STANDARD (`notebooks/`, `models/`, `reports/`, `assets/`, `backend/`, `frontend/`, `docs/`, `scripts/`).
- Dilarang membuat folder `datasets/` atau `src/` di root.
- Folder `models/` dan seluruh file `.joblib` **tidak pernah di-ignore** oleh Git (gunakan Git LFS hanya jika ada berkas tunggal >95 MB).
- Pertahankan pin `scikit-learn==1.6.1` dan `scipy==1.17.1` pada `backend/requirements.txt`.

## 3. Anti-Leakage, Scientific Integrity & UI Rules
- Semua endpoint prediksi wajib menolak field ekstra / kolom pasca-kejadian dengan HTTP `422` (`ConfigDict(extra="forbid")` + pemeriksaan `allowed` di `model_loader.py`).
- Jangan pernah mengarang metrik validasi/test atau dataset provenance; tandai `Belum terverifikasi` bila belum dibaca langsung dari `reports/` atau `models/`.
- Jaga **0 emoji** pada seluruh kode UI, label, dan dokumentasi.
- Pertahankan paritas 1:1 antara `docs/id/` dan `docs/en/`.

## 4. Definition of Done & Git Hygiene
- Backend lulus `.\.venv\Scripts\python.exe -m pytest -v` (`7 passed`).
- Frontend lulus `npm run build` (`tsc -b && vite build`).
- Gunakan Conventional Commits (`feat(day-55): ...`, `docs(day-55): ...`, `fix(day-55): ...`).
