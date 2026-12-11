# Frontend — RouteDelay Classifier Console

**Status:** Terimplementasi & Terverifikasi Build (React `18.3.1` + TypeScript `5.6.3` + Tailwind CSS `3.4.15` + Recharts `2.13.3` + Lucide React `0.460.0`; `npm run build` lulus dalam `3.65s`, `1990 modules transformed`).

## Fitur Utama (`frontend/src/pages/RouteDelayConsole.tsx`)
- **Dual-Mode Simulator:** Kontrol fitur dinamis dari `/api/v1/schema`, toggle `NOWCAST` vs `STATIC`, perbandingan skor *Static vs Nowcast vs Delta*, dan grafik batang probabilitas kelas (Recharts).
- **Dispatch Triage Queue:** Slider anggaran alert (`Top 5%–50%`), grafik distribusi risiko rute, tabel prioritas, dan tombol *Export CSV*.
- **Model & Report Audit:** Inspektor interaktif untuk seluruh berkas `reports/*.csv`.

## Setup & Build (Windows PowerShell)
```powershell
cd frontend
npm install
npm run build
npm run dev
```
