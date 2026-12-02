# Khai báo kiểu dữ liệu cho danh mục, chỉ số và báo cáo mô hình của router tách riêng.
from typing import Any

from pydantic import BaseModel, ConfigDict


class Metrics(BaseModel):
    model_config = ConfigDict(allow_inf_nan=False)
    accuracy: float | None = None
    precision_macro: float | None = None
    recall_macro: float | None = None
    f1_macro: float | None = None
    auc_ovr_macro: float | None = None
    mae: float | None = None
    mse: float | None = None
    rmse: float | None = None
    train_seconds: float | None = None
    cumulative_train_seconds: float | None = None
    predict_seconds: float | None = None
    evaluation_seconds: float | None = None


class ModelSummary(BaseModel):
    id: str
    name: str
    family: str
    config: dict[str, Any]
    labels: list[int]
    dataset_rows: dict[str, int]
    validation_metrics: Metrics
    test_metrics: Metrics
    inference_available: bool
    inference_note: str | None = None


class Catalog(BaseModel):
    models: list[ModelSummary]
    families: list[str]
    issues: list[str]


class Evaluation(BaseModel):
    metrics: Metrics
    confusion_matrix: list[list[int]] | None
    sample_count: int | None
    per_label: dict[str, dict[str, float]]
    artifacts: dict[str, str]


class HistoryPoint(BaseModel):
    model_id: str
    epoch: int
    train_loss: float | None
    val_loss: float | None
    validation_f1: float | None


class ModelDetail(ModelSummary):
    evaluations: dict[str, Evaluation]
    history: list[HistoryPoint]
