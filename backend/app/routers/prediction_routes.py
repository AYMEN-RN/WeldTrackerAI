from __future__ import annotations

from fastapi import APIRouter, HTTPException

from app.models.schemas import PredictRequest, PredictResponse
from app.services.ai_service import AIService

router = APIRouter(prefix="/api", tags=["prediction"])
ai_service = AIService()


@router.post("/predict", response_model=PredictResponse)
async def predict_quality(payload: PredictRequest) -> PredictResponse:
    try:
        return ai_service.predict_quality(payload)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {exc}") from exc
