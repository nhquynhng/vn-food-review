from pathlib import Path
import joblib
import sys

class ReviewClassifier:
    def __init__(self, model_dir):
        model_dir = Path(model_dir).resolve()
        if str(model_dir) not in sys.path:
            sys.path.insert(0, str(model_dir))
        self.pipeline = joblib.load(model_dir / "model.joblib")

    def predict(self, texts):
        if isinstance(texts, str):
            texts = [texts]
        if not isinstance(texts, list) or not all(isinstance(t, str) and t.strip() for t in texts):
            raise ValueError("Đầu vào phải là review hoặc danh sách review không rỗng nội dung.")
        if not texts:
            return []
        probabilities = self.pipeline.predict_proba(texts)
        labels = self.pipeline.classes_
        return [{
            "label": int(labels[row.argmax()]),
            "confidence": float(row.max()),
            "probabilities": {str(label): float(p) for label, p in zip(labels, row)},
        } for row in probabilities]
