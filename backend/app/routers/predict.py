from fastapi import APIRouter, Depends, HTTPException, Request

from app.schemas.prediction import PredictionRequest, PredictionResponse
from app.services.prediction_service import ModelNotFoundError, PredictionService
from app.services.registry import ModelRegistry

router = APIRouter(prefix="/api/v1", tags=["predictions"])


def get_registry(request: Request) -> ModelRegistry:
    return request.app.state.registry


@router.post("/predictions", response_model=PredictionResponse)
def predict(payload: PredictionRequest, store: ModelRegistry = Depends(get_registry)):
    service = PredictionService(store)
    try:
        return service.predict(payload.model_ids, payload.texts)
    except ModelNotFoundError as error:
        raise HTTPException(404, f"Không tìm thấy model: {error.args[0]}")
