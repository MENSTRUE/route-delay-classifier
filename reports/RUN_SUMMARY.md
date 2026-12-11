# RouteDelay Classifier v2 — Run Summary (Day 55)

- Generated (UTC): 2026-12-10T03:04:36
- Sumber: segment_level_data.csv (asal belum terverifikasi; bukan diklaim MTA)
- Split: `temporal_by_day` | train/val/test rows = 533,126 / 122,360 / 102,706 | hari: {'train': 39, 'val': 8, 'test': 8}
- Label: score = run_time/ref_link - 1; ref_link = median run_time TRAIN per link (n>=30); kelas: score<=0.25 | 0.25<score<=0.75 | >0.75

## Temuan (dari angka eksekusi)

- 1. Unit label: R² log(run_time) segmen+arah = 0.17 vs per-link = 0.65; kesesuaian label v1 vs v2 hanya 68.2%.
- 2. Static champion (S4_hgb_static): macro-F1 test 0.480 (CI-hari 0.471..0.487), akurasi 0.629 vs majority 0.744.
- 3. Nowcast champion (N2_hgb_nowcast): macro-F1 test 0.514 (CI-hari 0.507..0.519); selisih vs static +0.033 (CI +0.027..+0.041).
- 4. Grup fitur terpenting (static): GROUP:LINK (drop 0.139); (nowcast): GROUP:LINK (drop 0.115).
- 5. Konvergensi: konfigurasi dengan best_iter < max_iter: static 83%, nowcast 67%.
- 6. Ambiguitas batas kelas: error static 48.7% dekat batas vs 34.6% jauh dari batas.
- 7. ECE top-1: static 0.131, nowcast 0.119.

## Held-out TEST

| task | champion | macro-F1 | balanced acc | accuracy | MCC | log-loss |
|---|---|---|---|---|---|---|
| static | S4_hgb_static | 0.4805 | 0.4996 | 0.6293 | 0.1990 | 0.6520 |
| nowcast | N2_hgb_nowcast | 0.5139 | 0.5215 | 0.6508 | 0.2323 | 0.6245 |

## Keterbatasan

- Target = waktu tempuh relatif median historis train per ruas, bukan keterlambatan terhadap jadwal.
- Nowcast membutuhkan feed kejadian terkini; recipe belum divalidasi sebagai servis.
- Asal data dan zona waktu belum terverifikasi; hasil hanya berlaku untuk rentang tanggal data ini.
- ONNX tidak dicoba di v2. Research prototype, bukan production-ready.