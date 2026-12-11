from fastapi import APIRouter, HTTPException, Query

from app.inference.model_loader import runtime
from app.schemas.route_delay import BatchPredictRequest, CompareRequest, PredictRequest, PredictResponse
from app.services.route_service import RouteDelayService

router = APIRouter(prefix="/api/v1", tags=["route-delay"])
service = RouteDelayService(runtime)


@router.get("/schema")
def get_schema() -> dict:
    if not runtime.is_loaded:
        raise HTTPException(status_code=503, detail="Models are not loaded.")
    return service.get_schema_payload()


@router.post("/predict", response_model=PredictResponse)
def predict(payload: PredictRequest) -> dict:
    if not runtime.is_loaded:
        raise HTTPException(status_code=503, detail="Models are not loaded.")
    try:
        return service.predict_single(payload.mode, payload.features)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@router.post("/predict/compare")
def predict_compare(payload: CompareRequest) -> dict:
    if not runtime.is_loaded:
        raise HTTPException(status_code=503, detail="Models are not loaded.")
    try:
        return service.compare_modes(payload.features)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@router.post("/triage/batch")
def triage_batch(payload: BatchPredictRequest) -> dict:
    if not runtime.is_loaded:
        raise HTTPException(status_code=503, detail="Models are not loaded.")
    try:
        return service.score_batch(
            mode=payload.mode,
            items=payload.items,
            alert_budget_pct=payload.alert_budget_pct,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@router.get("/triage/sample")
def triage_sample(
    mode: str = Query(default="nowcast"),
    alert_budget_pct: float = Query(default=15.0, ge=1.0, le=100.0),
    limit: int = Query(default=24, ge=5, le=100),
) -> dict:
    if not runtime.is_loaded:
        raise HTTPException(status_code=503, detail="Models are not loaded.")
    use_mode = mode if mode in runtime.models else next(iter(runtime.models.keys()))
    return service.load_sample_batch(mode=use_mode, limit=limit, alert_budget_pct=alert_budget_pct)


@router.get("/analytics/overview")
def analytics_overview() -> dict:
    return service.load_analytics_overview()
