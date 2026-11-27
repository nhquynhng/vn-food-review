"""Đăng ký thêm adapter tại đây khi có format model khác, ví dụ PhoBERT."""
from pathlib import Path

import joblib

from app.schemas import Prediction


class SklearnPredictor:
    def __init__(self, folder: Path):
        self.pipeline = joblib.load(folder / "model.joblib")

    def predict(self, texts: list[str]) -> list[Prediction]:
        if not hasattr(self.pipeline, "predict_proba"):
            return [Prediction(label=int(label), confidence=None, probabilities={})
                    for label in self.pipeline.predict(texts)]
        probabilities = self.pipeline.predict_proba(texts)
        labels = self.pipeline.classes_
        return [Prediction(label=int(labels[row.argmax()]), confidence=float(row.max()),
                           probabilities={str(label): float(value) for label, value in zip(labels, row)})
                for row in probabilities]


PREDICTORS = {"sklearn_joblib": SklearnPredictor}
