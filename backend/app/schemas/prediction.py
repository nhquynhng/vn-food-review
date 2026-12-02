# Khai báo request, giới hạn đầu vào và kết quả dự đoán cho router tách riêng.
from typing import Annotated

from pydantic import BaseModel, Field, StringConstraints

ReviewText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=5000)]


class PredictionRequest(BaseModel):
    model_ids: list[Annotated[str, StringConstraints(min_length=1, max_length=200)]] = Field(min_length=1, max_length=16)
    texts: list[ReviewText] = Field(min_length=1, max_length=16)


class Prediction(BaseModel):
    label: int
    confidence: float | None
    probabilities: dict[str, float]


class ModelPredictions(BaseModel):
    model_id: str
    predictions: list[Prediction]
    prediction_seconds: float
    error: str | None = None


class PredictionResponse(BaseModel):
    results: list[ModelPredictions]
