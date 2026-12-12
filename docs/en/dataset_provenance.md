# Dataset Card & Provenance ? RouteDelay Classifier (Day 55)

## 1. Dataset Identity, Official Sources & Licenses
The raw dataset package totals **~9.85 GB** (`PACKAGE_CRC_PASS`, 0 integrity errors) and combines two public transit data sources:

1. **MTA NYCT Bus GTFS-RT (New York City Transit)**
   - **Format & Coverage:** `parquet`, `2?4 Nov 2026`.
   - **Official Source:** [MTA Developer Resources](https://new.mta.info/developers) | [MTA Bus Time GTFS-RT Documentation](https://bustime.mta.info/wiki/Developers/GTFSRt).
   - **License:** MTA Developer / Open Data Terms of Use.
2. **England GTFS**
   - **Snapshot Version:** `20250901`.
   - **Official Source:** [UK Department for Transport ? Bus Open Data Service (BODS)](https://data.bus-data.dft.gov.uk/).
   - **License:** UK Open Government Licence v3.0 (OGL v3.0) per BODS portal terms.

## 2. Data Audits & Supporting Reports
- **Split Summary:** [`reports/split_summary.csv`](../../reports/split_summary.csv)
- **Segment Hierarchy Summary:** [`reports/segment_hierarchy_summary.csv`](../../reports/segment_hierarchy_summary.csv)
- **Model Search & Validation:** [`reports/search_static.csv`](../../reports/search_static.csv), [`reports/search_nowcast.csv`](../../reports/search_nowcast.csv), [`reports/validation_selection.csv`](../../reports/validation_selection.csv)

## 3. Storage & Re-Acquisition
- Raw dataset files (~9.85 GB) are **excluded from Git** (per `AGENTS.md`).
- To re-acquire: retrieve GTFS-RT feeds via MTA Developer Resources and the England GTFS archive via UK DfT BODS, then run preprocessing in `notebooks/day55_route_delay_classifier.ipynb`.
