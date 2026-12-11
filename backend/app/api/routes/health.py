from fastapi import APIRouter

from app.inference.model_loader import runtime

router = APIRouter(tags=["health"])


@router.get("/health")
def health_check() -> dict:
    return {
        "status": "ok" if runtime.is_loaded else "degraded",
        "model_loaded": runtime.is_loaded,
        "available_modes": list(runtime.models.keys()),
        "feature_counts": {k: len(v) for k, v in runtime.feature_names.items()},
        "class_count": len(runtime.classes),
        "sample_rows_loaded": len(runtime.sample_df) if runtime.sample_df is not None else 0,
    }
