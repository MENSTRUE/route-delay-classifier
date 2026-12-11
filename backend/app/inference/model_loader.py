import json
import math
import time
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd

from app.core.config import settings
from app.core.logging import logger

FORBIDDEN_LEAKAGE_HINTS = {
    "actual_delay",
    "delay_minutes",
    "delay_min",
    "arrival_delay",
    "actual_arrival",
    "actual_arrival_time",
    "target",
    "label",
    "y_true",
    "is_delayed",
    "delay_class",
}


def _safe_val(v: Any) -> Any:
    if isinstance(v, (float, np.floating)):
        f = float(v)
        return None if (math.isnan(f) or math.isinf(f)) else f
    if isinstance(v, (np.integer,)):
        return int(v)
    if isinstance(v, (np.bool_,)):
        return bool(v)
    try:
        if pd.isna(v):
            return None
    except Exception:
        pass
    return v


def df_to_safe_records(df: pd.DataFrame) -> list[dict[str, Any]]:
    records: list[dict[str, Any]] = []
    for raw in df.to_dict(orient="records"):
        records.append({str(k): _safe_val(v) for k, v in raw.items()})
    return records


def _extract_estimator(obj: Any) -> Any:
    if isinstance(obj, dict):
        for key in ("model", "pipeline", "estimator", "champion", "classifier"):
            if key in obj and obj[key] is not None:
                return obj[key]
        raise RuntimeError("Joblib dict does not contain a recognized estimator key.")
    return obj


def _infer_feature_names(model: Any, spec: dict[str, Any], mode: str) -> list[str]:
    if hasattr(model, "feature_names_in_"):
        return [str(c) for c in model.feature_names_in_]
    if hasattr(model, "feature_name_"):
        return [str(c) for c in model.feature_name_]

    # Inspect feature_spec.json flexibly
    candidates = [
        spec.get(f"{mode}_features"),
        spec.get(mode, {}).get("features") if isinstance(spec.get(mode), dict) else None,
        spec.get("features"),
        spec.get("feature_columns"),
    ]
    for c in candidates:
        if isinstance(c, list) and c:
            return [str(x) for x in c]
        if isinstance(c, dict):
            num = c.get("numeric", []) or c.get("numerical", [])
            cat = c.get("categorical", [])
            if num or cat:
                return [str(x) for x in list(num) + list(cat)]
    return []


def _parse_class_mapping(raw: Any, model: Any) -> list[dict[str, Any]]:
    classes: list[dict[str, Any]] = []
    if isinstance(raw, dict):
        if "id_to_label" in raw and isinstance(raw["id_to_label"], dict):
            for k, v in sorted(raw["id_to_label"].items(), key=lambda kv: str(kv[0])):
                classes.append({"id": int(k) if str(k).isdigit() else k, "label": str(v)})
        elif "classes" in raw and isinstance(raw["classes"], list):
            for idx, v in enumerate(raw["classes"]):
                classes.append({"id": idx, "label": str(v)})
        else:
            # Handle {0: "On-Time", 1: "Minor", ...} or {"On-Time": 0, ...}
            keys_are_ints = all(str(k).lstrip("-").isdigit() for k in raw.keys())
            if keys_are_ints:
                for k, v in sorted(raw.items(), key=lambda kv: int(kv[0])):
                    classes.append({"id": int(k), "label": str(v)})
            else:
                for k, v in sorted(raw.items(), key=lambda kv: str(kv[1])):
                    classes.append({"id": v, "label": str(k)})
    elif isinstance(raw, list):
        for idx, v in enumerate(raw):
            classes.append({"id": idx, "label": str(v)})

    if not classes and hasattr(model, "classes_"):
        for c in model.classes_:
            classes.append({"id": _safe_val(c), "label": str(c)})
    return classes


class RouteDelayRuntime:
    """Loads both Static and Nowcast Day 55 RouteDelay champions + metadata."""

    def __init__(
        self,
        model_dir: Path | None = None,
        reports_dir: Path | None = None,
        assets_dir: Path | None = None,
    ) -> None:
        self.model_dir = Path(model_dir or settings.model_dir)
        self.reports_dir = Path(reports_dir or settings.reports_dir)
        self.assets_dir = Path(assets_dir or settings.assets_dir)

        self.models: dict[str, Any] = {}
        self.feature_names: dict[str, list[str]] = {}
        self.feature_spec: dict[str, Any] = {}
        self.class_mapping_raw: Any = {}
        self.classes: list[dict[str, Any]] = []
        self.model_metadata: dict[str, Any] = {}
        self.sample_df: pd.DataFrame | None = None
        self.ui_fields: dict[str, list[dict[str, Any]]] = {}
        self.loaded_at: float | None = None

    @property
    def is_loaded(self) -> bool:
        return len(self.models) > 0

    def load(self) -> None:
        t0 = time.perf_counter()

        spec_path = self.model_dir / "feature_spec.json"
        if spec_path.is_file():
            self.feature_spec = json.loads(spec_path.read_text(encoding="utf-8"))

        cmap_path = self.model_dir / "class_mapping.json"
        if cmap_path.is_file():
            self.class_mapping_raw = json.loads(cmap_path.read_text(encoding="utf-8"))

        meta_path = self.model_dir / "model_metadata.json"
        if meta_path.is_file():
            self.model_metadata = json.loads(meta_path.read_text(encoding="utf-8"))

        model_files = {
            "nowcast": self.model_dir / "route_delay_nowcast_champion.joblib",
            "static": self.model_dir / "route_delay_static_champion.joblib",
        }
        for mode, mpath in model_files.items():
            if mpath.is_file():
                est = _extract_estimator(joblib.load(mpath))
                self.models[mode] = est
                self.feature_names[mode] = _infer_feature_names(est, self.feature_spec, mode)

        if not self.models:
            raise FileNotFoundError(
                f"No Day 55 champion .joblib models found in {self.model_dir}."
            )

        primary_model = self.models.get("nowcast") or next(iter(self.models.values()))
        self.classes = _parse_class_mapping(self.class_mapping_raw, primary_model)

        self._load_sample_dataframe()
        self._build_ui_field_specs()

        self.loaded_at = time.time()
        elapsed = (time.perf_counter() - t0) * 1000.0
        logger.info(
            "Loaded RouteDelay models=%s | classes=%d | samples=%d in %.1f ms",
            list(self.models.keys()),
            len(self.classes),
            len(self.sample_df) if self.sample_df is not None else 0,
            elapsed,
        )

    def _load_sample_dataframe(self) -> None:
        search_dirs = [self.assets_dir / "examples", self.reports_dir]
        for sdir in search_dirs:
            if not sdir.is_dir():
                continue
            for csv_path in sorted(sdir.glob("*.csv")):
                name_low = csv_path.name.lower()
                if any(k in name_low for k in ("example", "sample", "test_pred", "eval")):
                    try:
                        df = pd.read_csv(csv_path, nrows=100)
                        if len(df) > 0:
                            # Check overlap with any model's features
                            all_feats = set().union(*self.feature_names.values())
                            if len(all_feats.intersection(set(df.columns))) >= 2:
                                self.sample_df = df
                                return
                    except Exception:
                        continue
        self.sample_df = None

    def _build_ui_field_specs(self) -> None:
        categorical_hints: set[str] = set()
        for key in ("categorical_features", "categorical", "cat_features"):
            vals = self.feature_spec.get(key)
            if isinstance(vals, list):
                categorical_hints.update(str(x) for x in vals)
        for mode_key in ("static", "nowcast"):
            sub = self.feature_spec.get(mode_key)
            if isinstance(sub, dict):
                for key in ("categorical", "categorical_features", "cat_features"):
                    vals = sub.get(key)
                    if isinstance(vals, list):
                        categorical_hints.update(str(x) for x in vals)

        for mode, feats in self.feature_names.items():
            specs: list[dict[str, Any]] = []
            for f in feats:
                ftype = "categorical" if f in categorical_hints else "numeric"
                default_val: Any = 0.0
                options: list[str] = []
                min_val: float | None = None
                max_val: float | None = None

                if self.sample_df is not None and f in self.sample_df.columns:
                    col = self.sample_df[f].dropna()
                    if len(col) > 0:
                        if pd.api.types.is_numeric_dtype(col) and f not in categorical_hints:
                            ftype = "numeric"
                            default_val = round(float(col.median()), 4)
                            min_val = round(float(col.min()), 4)
                            max_val = round(float(col.max()), 4)
                            if min_val == max_val:
                                max_val = min_val + 10.0
                        else:
                            ftype = "categorical"
                            uniq = [str(x) for x in col.astype(str).unique().tolist()[:40]]
                            options = uniq
                            default_val = uniq[0] if uniq else "UNKNOWN"
                elif ftype == "categorical":
                    default_val = "UNKNOWN"
                    options = ["UNKNOWN"]
                else:
                    # Smart numeric defaults by feature name
                    fl = f.lower()
                    if "hour" in fl:
                        default_val, min_val, max_val = 14.0, 0.0, 23.0
                    elif "dow" in fl or "weekday" in fl or "day_of_week" in fl:
                        default_val, min_val, max_val = 2.0, 0.0, 6.0
                    elif "month" in fl:
                        default_val, min_val, max_val = 7.0, 1.0, 12.0
                    elif "sin" in fl or "cos" in fl:
                        default_val, min_val, max_val = 0.0, -1.0, 1.0
                    elif "weekend" in fl or "is_" in fl:
                        default_val, min_val, max_val = 0.0, 0.0, 1.0
                    else:
                        default_val, min_val, max_val = 1.0, 0.0, 100.0

                specs.append(
                    {
                        "name": f,
                        "type": ftype,
                        "default": default_val,
                        "min": min_val,
                        "max": max_val,
                        "options": options,
                    }
                )
            self.ui_fields[mode] = specs

    def get_default_payload(self, mode: str) -> dict[str, Any]:
        return {f["name"]: f["default"] for f in self.ui_fields.get(mode, [])}

    def score_records(
        self, mode: str, rows: list[dict[str, Any]]
    ) -> tuple[list[dict[str, Any]], float]:
        if mode not in self.models:
            raise ValueError(f"Unsupported model mode '{mode}'. Available: {list(self.models.keys())}")

        model = self.models[mode]
        feats = self.feature_names[mode]
        allowed = set(feats)

        # Strict anti-leakage / unknown field check
        for idx, row in enumerate(rows):
            extra = set(row.keys()) - allowed
            if extra:
                raise ValueError(
                    f"Row {idx} contains forbidden or unknown fields for mode '{mode}': {sorted(extra)}"
                )
            missing = allowed - set(row.keys())
            if missing:
                raise ValueError(
                    f"Row {idx} is missing required features for mode '{mode}': {sorted(missing)}"
                )

        df = pd.DataFrame(rows)[feats].copy()
        field_type_map = {f["name"]: f["type"] for f in self.ui_fields.get(mode, [])}
        for col in feats:
            if field_type_map.get(col) == "categorical":
                df[col] = df[col].astype(str)
            else:
                df[col] = pd.to_numeric(df[col], errors="coerce")

        t0 = time.perf_counter()
        if hasattr(model, "predict_proba"):
            proba_mat = np.asarray(model.predict_proba(df), dtype=float)
            preds = model.predict(df)
        else:
            preds = model.predict(df)
            proba_mat = None
        latency_ms = (time.perf_counter() - t0) * 1000.0

        class_labels = [c["label"] for c in self.classes]
        results: list[dict[str, Any]] = []
        for i in range(len(df)):
            pred_raw = _safe_val(preds[i])
            probs_dict: dict[str, float] = {}
            if proba_mat is not None:
                row_p = proba_mat[i]
                for c_idx, p_val in enumerate(row_p):
                    lbl = class_labels[c_idx] if c_idx < len(class_labels) else f"class_{c_idx}"
                    probs_dict[str(lbl)] = round(float(p_val), 6)
                # Delay risk score = probability of positive/non-zero delay class(es)
                if len(row_p) == 2:
                    delay_risk = float(row_p[1])
                else:
                    delay_risk = float(1.0 - row_p[0])
            else:
                delay_risk = float(pred_raw) if isinstance(pred_raw, (int, float)) else 0.0

            pred_label = str(pred_raw)
            if isinstance(pred_raw, int) and 0 <= pred_raw < len(class_labels):
                pred_label = class_labels[pred_raw]

            results.append(
                {
                    "predicted_class_id": pred_raw,
                    "predicted_label": pred_label,
                    "delay_risk_score": round(delay_risk, 6),
                    "probabilities": probs_dict,
                }
            )
        return results, latency_ms


runtime = RouteDelayRuntime()
