import json
import math
from pathlib import Path
from typing import Any

import pandas as pd

from app.inference.model_loader import RouteDelayRuntime, df_to_safe_records


class RouteDelayService:
    def __init__(self, rt: RouteDelayRuntime) -> None:
        self.rt = rt

    def get_schema_payload(self) -> dict[str, Any]:
        return {
            "available_modes": list(self.rt.models.keys()),
            "classes": self.rt.classes,
            "feature_names": self.rt.feature_names,
            "ui_fields": self.rt.ui_fields,
            "feature_spec": self.rt.feature_spec,
            "model_metadata": self.rt.model_metadata,
        }

    def predict_single(self, mode: str, features: dict[str, Any]) -> dict[str, Any]:
        res_list, ms = self.rt.score_records(mode, [features])
        return {
            "mode": mode,
            **res_list[0],
            "inference_ms": round(ms, 3),
            "feature_count": len(self.rt.feature_names[mode]),
        }

    def compare_modes(self, features: dict[str, Any]) -> dict[str, Any]:
        out: dict[str, Any] = {}
        for mode in ("static", "nowcast"):
            if mode not in self.rt.models:
                continue
            defaults = self.rt.get_default_payload(mode)
            aligned = {k: features.get(k, defaults[k]) for k in self.rt.feature_names[mode]}
            out[mode] = self.predict_single(mode, aligned)
        delta = None
        if "static" in out and "nowcast" in out:
            delta = round(
                float(out["nowcast"]["delay_risk_score"]) - float(out["static"]["delay_risk_score"]),
                6,
            )
        return {"comparison": out, "nowcast_minus_static_risk": delta}

    def score_batch(
        self, mode: str, items: list[dict[str, Any]], alert_budget_pct: float = 15.0
    ) -> dict[str, Any]:
        defaults = self.rt.get_default_payload(mode)
        feats = self.rt.feature_names[mode]
        aligned_rows = [{k: row.get(k, defaults[k]) for k in feats} for row in items]

        preds, ms = self.rt.score_records(mode, aligned_rows)
        total = len(aligned_rows)
        budget_k = max(1, int(math.ceil(total * (alert_budget_pct / 100.0))))

        enriched = []
        for idx, (row, pred) in enumerate(zip(aligned_rows, preds), start=1):
            enriched.append(
                {
                    "row_id": f"ROUTE-{idx:03d}",
                    "features": row,
                    **pred,
                }
            )
        enriched.sort(key=lambda x: x["delay_risk_score"], reverse=True)
        for rank, item in enumerate(enriched, start=1):
            item["rank"] = rank
            item["dispatch_alert"] = rank <= budget_k

        return {
            "mode": mode,
            "total_routes": total,
            "alert_budget_pct": alert_budget_pct,
            "alert_count": budget_k,
            "cutoff_risk_score": enriched[budget_k - 1]["delay_risk_score"] if enriched else 0.0,
            "inference_ms": round(ms, 3),
            "ranked_routes": enriched,
        }

    def load_sample_batch(self, mode: str, limit: int = 24, alert_budget_pct: float = 15.0) -> dict[str, Any]:
        if self.rt.sample_df is not None and len(self.rt.sample_df) > 0:
            rows = df_to_safe_records(self.rt.sample_df.head(limit))
        else:
            # Generate deterministic synthetic variations around defaults
            base = self.rt.get_default_payload(mode)
            rows = []
            for i in range(min(limit, 16)):
                r = dict(base)
                for f in self.rt.ui_fields.get(mode, []):
                    if f["type"] == "numeric" and f["min"] is not None and f["max"] is not None:
                        span = float(f["max"]) - float(f["min"])
                        r[f["name"]] = round(float(f["min"]) + span * ((i + 1) / 17.0), 4)
                    elif f["type"] == "categorical" and f["options"]:
                        r[f["name"]] = f["options"][i % len(f["options"])]
                rows.append(r)
        return self.score_batch(mode=mode, items=rows, alert_budget_pct=alert_budget_pct)

    def load_analytics_overview(self) -> dict[str, Any]:
        rdir: Path = self.rt.reports_dir
        csv_reports: dict[str, list[dict[str, Any]]] = {}
        json_reports: dict[str, Any] = {}

        if rdir.is_dir():
            for p in sorted(rdir.glob("*.csv")):
                try:
                    df = pd.read_csv(p, nrows=200)
                    csv_reports[p.stem] = df_to_safe_records(df)
                except Exception:
                    continue
            for p in sorted(rdir.glob("*.json")):
                try:
                    json_reports[p.stem] = json.loads(p.read_text(encoding="utf-8"))
                except Exception:
                    continue

        return {
            "model_metadata": self.rt.model_metadata,
            "feature_spec": self.rt.feature_spec,
            "classes": self.rt.classes,
            "csv_reports": csv_reports,
            "json_reports": json_reports,
        }
