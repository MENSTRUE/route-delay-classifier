# Dataset Card & Provenance ? RouteDelay Classifier (Day 55)

## 1. Identitas, Sumber Resmi & Lisensi
Paket dataset proyek ini berukuran total **~9.85 GB** (`PACKAGE_CRC_PASS`, 0 *integrity error*) dan terdiri dari dua sumber data transportasi bus publik:

1. **MTA NYCT Bus GTFS-RT (New York City Transit)**
   - **Format & Cakupan:** `parquet`, periode `2?4 Nov 2026`.
   - **Sumber Resmi:** [MTA Developer Resources](https://new.mta.info/developers) | [MTA Bus Time GTFS-RT Documentation](https://bustime.mta.info/wiki/Developers/GTFSRt).
   - **Lisensi:** Ketentuan Penggunaan Data Terbuka MTA (*MTA Developer Terms*).
2. **England GTFS**
   - **Versi Snapshot:** `20250901`.
   - **Sumber Resmi:** [UK Department for Transport ? Bus Open Data Service (BODS)](https://data.bus-data.dft.gov.uk/).
   - **Lisensi:** *UK Open Government Licence v3.0 (OGL v3.0)* sesuai ketentuan portal BODS.

## 2. Audit Data & Laporan Terkait
- **Ringkasan Split:** [`reports/split_summary.csv`](../../reports/split_summary.csv)
- **Ringkasan Hierarki Segmen:** [`reports/segment_hierarchy_summary.csv`](../../reports/segment_hierarchy_summary.csv)
- **Pencarian Model & Validasi:** [`reports/search_static.csv`](../../reports/search_static.csv), [`reports/search_nowcast.csv`](../../reports/search_nowcast.csv), [`reports/validation_selection.csv`](../../reports/validation_selection.csv)

## 3. Penyimpanan & Cara Memperoleh Kembali
- Data mentah (~9.85 GB) **tidak disimpan di Git** (sesuai kebijakan `AGENTS.md`).
- Untuk memperoleh kembali dataset: unduh feed GTFS-RT dari portal MTA Developer dan snapshot GTFS Inggris dari portal UK DfT BODS, lalu jalankan prapemrosesan pada `notebooks/day55_route_delay_classifier.ipynb`.
