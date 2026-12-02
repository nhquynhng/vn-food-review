# Điều phối dự đoán cho router tách riêng, xử lý lỗi theo từng mô hình.
import logging
from time import perf_counter

from app.schemas.prediction import ModelPredictions, PredictionResponse
from app.services.registry import ModelRegistry
from app.utils.preprocessing import preprocess_texts

logger = logging.getLogger(__name__)


class ModelNotFoundError(KeyError):
    """Ném ra khi model_id không tồn tại trong ModelRegistry."""


class PredictionService:
    """Điều phối tiền xử lý văn bản và suy đoán trên một hoặc nhiều checkpoint."""

    def __init__(self, store: ModelRegistry):
        self.store = store

    # Bỏ ID trùng, làm sạch review rồi dự đoán và đo thời gian cho từng mô hình.
    def predict(self, model_ids: list[str], texts: list[str]) -> PredictionResponse:
        unique_model_ids = list(dict.fromkeys(model_ids))
        for model_id in unique_model_ids:
            if model_id not in self.store.entries:
                raise ModelNotFoundError(model_id)

        cleaned_texts = preprocess_texts(texts)
        results: list[ModelPredictions] = []

        for model_id in unique_model_ids:
            start = perf_counter()
            try:
                predictor = self.store.predictor(model_id)
                start = perf_counter()
                predictions = predictor.predict(cleaned_texts)
                results.append(
                    ModelPredictions(
                        model_id=model_id,
                        predictions=predictions,
                        prediction_seconds=perf_counter() - start,
                    )
                )
            except Exception as error:
                logger.warning("Prediction unavailable for %s: %s", model_id, error)
                message = (
                    str(error)
                    if isinstance(error, RuntimeError)
                    else "Không dự đoán được review. Kiểm tra log backend."
                )
                results.append(
                    ModelPredictions(
                        model_id=model_id,
                        predictions=[],
                        prediction_seconds=perf_counter() - start,
                        error=message,
                    )
                )

        return PredictionResponse(results=results)
