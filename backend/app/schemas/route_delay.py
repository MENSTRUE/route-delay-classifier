from typing import Any, Literal
from pydantic import BaseModel, ConfigDict, Field


class PredictRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    mode: Literal["nowcast", "static"] = Field(
        default="nowcast",
        description="Champion model mode: 'nowcast' (real-time pre-dispatch) or 'static' (schedule-only).",
    )
    features: dict[str, Any] = Field(..., description="Exact feature dictionary matching feature_spec.json")


class PredictResponse(BaseModel):
    mode: str
    predicted_class_id: Any
    predicted_label: str
    delay_risk_score: float
    probabilities: dict[str, float]
    inference_ms: float
    feature_count: int


class CompareRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    features: dict[str, Any] = Field(
        ..., description="Superset of static + nowcast features for side-by-side comparison"
    )


class BatchPredictRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    mode: Literal["nowcast", "static"] = Field(default="nowcast")
    alert_budget_pct: float = Field(default=15.0, ge=1.0, le=100.0)
    items: list[dict[str, Any]] = Field(..., min_length=1, max_length=200)
