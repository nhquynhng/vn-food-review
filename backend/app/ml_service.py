# Nạp pipeline đã huấn luyện, đọc báo cáo và dự đoán cảm xúc cho API đang chạy.
from __future__ import annotations

import csv
import json
import re
import sys
import time
import unicodedata
from pathlib import Path
from typing import Any

import joblib

MODEL_ROOT = Path(__file__).resolve().parent.parent.parent / "model"

LABEL_TO_SENTIMENT = {
    0: "Tiêu cực",
    1: "Tích cực",
    2: "Trung lập",
}

MODEL_SPECS = {
    "svm": {
        "name": "Linear SVM (TF-IDF + Calibrated)",
        "family": "svm",
        "file": "model.joblib",
    },
    "dt": {
        "name": "Decision Tree (TF-IDF)",
        "family": "dt",
        "file": "model.joblib",
    },
    "ann": {
        "name": "ANN / MLPClassifier (TF-IDF)",
        "family": "ann",
        "file": "model.joblib",
    },
    "knn": {
        "name": "KNN (TF-IDF, k=11)",
        "family": "knn",
        "directory": "knn/result_20261203",
        "file": "model.joblib",
    },
}


# Chuẩn hóa Unicode NFC, chuyển chữ thường và gộp khoảng trắng trước khi dự đoán.
def clean_text(text: str) -> str:
    text = unicodedata.normalize("NFC", text).lower()
    return re.sub(r"\s+", " ", text).strip()


# Đọc báo cáo JSON, trả dict rỗng nếu file chưa có.
def _read_json(path: Path) -> dict[str, Any]:
    if not path.exists():
        return {}
    return json.loads(path.read_text(encoding="utf-8"))


# Đếm cặp nhãn thật và nhãn dự đoán từ CSV để tạo ma trận nhầm lẫn.
def _read_confusion_from_predictions(csv_path: Path, labels: list[int]) -> list[list[int]] | None:
    if not csv_path.exists():
        return None
    idx = {lbl: i for i, lbl in enumerate(labels)}
    n = len(labels)
    matrix = [[0] * n for _ in range(n)]
    with csv_path.open("r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            y_true = row.get("y_true") or row.get("true_label") or row.get("label")
            y_pred = row.get("y_pred") or row.get("pred_label") or row.get("prediction")
            if y_true is None or y_pred is None:
                continue
            ti, pi = idx.get(int(y_true)), idx.get(int(y_pred))
            if ti is not None and pi is not None:
                matrix[ti][pi] += 1
    return matrix if sum(sum(r) for r in matrix) > 0 else None


# Đưa các tên chỉ số và tên trường thời gian về định dạng thống nhất.
def _normalize_metrics(raw: dict[str, Any]) -> dict[str, float | None]:
    if not raw:
        return {}
    return {
        "accuracy": raw.get("accuracy"),
        "f1_macro": raw.get("f1_macro"),
        "precision_macro": raw.get("precision_macro"),
        "recall_macro": raw.get("recall_macro"),
        "auc_ovr_macro": raw.get("auc_ovr_macro"),
        "mae": raw.get("mae"),
        "mse": raw.get("mse"),
        "rmse": raw.get("rmse"),
        "train_seconds": raw.get("train_seconds", raw.get("train_time_sec")),
        "cumulative_train_seconds": raw.get("cumulative_train_seconds", raw.get("train_seconds", raw.get("train_time_sec"))),
        "predict_seconds": raw.get("predict_seconds", raw.get("test_infer_time_sec")),
        "evaluation_seconds": raw.get("evaluation_seconds", raw.get("test_infer_time_sec")),
    }


# Gom chỉ số, ma trận nhầm lẫn và đường dẫn báo cáo theo tập validation hoặc test.
def _load_split_eval(model_id: str, model_dir: Path, split: str, labels: list[int], fallback_metrics: dict[str, Any]) -> dict[str, Any]:
    split_dir = model_dir / split
    metrics = _normalize_metrics(_read_json(split_dir / "metrics.json"))
    if not metrics:
        metrics = _normalize_metrics(fallback_metrics)

    report = _read_json(split_dir / "classification_report.json")
    per_label: dict[str, dict[str, float]] = {}
    for lbl in labels:
        key = str(lbl)
        if isinstance(report.get(key), dict):
            per_label[key] = report[key]

    cm = _read_confusion_from_predictions(split_dir / "predictions.csv", labels)
    artifacts: dict[str, str] = {}
    artifact_base = f"/api/v1/artifacts/{model_dir.relative_to(MODEL_ROOT).as_posix()}"
    if split_dir.exists():
        for fname in ("confusion_matrix.png", "per_label_scores.png", "metrics.json", "errors.csv"):
            if (split_dir / fname).exists():
                artifacts[fname] = f"{artifact_base}/{split}/{fname}"
    elif split == "test":
        spec = MODEL_SPECS[model_id]
        for key in ("cm_image", "metrics_file"):
            fname = spec.get(key)
            if fname and (model_dir / fname).exists():
                artifacts[fname] = f"{artifact_base}/{fname}"

    sample_count = sum(int(v.get("support", 0)) for v in per_label.values()) or None
    return {
        "metrics": metrics,
        "confusion_matrix": cm,
        "sample_count": sample_count,
        "per_label": per_label,
        "artifacts": artifacts,
    }


class MLService:
    def __init__(self) -> None:
        self.models: dict[str, Any] = {}
        self.summaries: dict[str, dict[str, Any]] = {}
        self.details: dict[str, dict[str, Any]] = {}
        self.issues: list[str] = []
        self._load_all()

    # Nạp pipeline theo MODEL_SPECS, gom báo cáo và ghi lại lỗi khi không nạp được.
    def _load_all(self) -> None:
        for model_id, spec in MODEL_SPECS.items():
<<<<<<< HEAD
            model_dir = (MODEL_ROOT / model_id).resolve()
=======
            model_dir = MODEL_ROOT / spec.get("directory", model_id)
>>>>>>> 077b421a (fix UI)
            model_path = model_dir / spec["file"]
            if not model_path.exists():
                self.issues.append(f"Thiếu file model {model_id}: {model_path.name}")
                continue
            try:
                if str(model_dir) not in sys.path:
                    sys.path.insert(0, str(model_dir))
                pipeline = joblib.load(model_path)
            except Exception as exc:
                self.issues.append(f"Không nạp được {model_id}: {exc}")
                continue

            meta = _read_json(model_dir / "metadata.json")
            metrics_json = _read_json(model_dir / spec["metrics_file"]) if "metrics_file" in spec else {}
            labels = [int(x) for x in meta.get("labels", [0, 1, 2])]

            val_eval = _load_split_eval(model_id, model_dir, "validation", labels, meta.get("validation_metrics") or {})
            test_eval = _load_split_eval(model_id, model_dir, "test", labels, meta.get("test_metrics") or metrics_json)

            val_metrics = _normalize_metrics(meta.get("validation_metrics", {})) or val_eval["metrics"]
            test_metrics = _normalize_metrics(meta.get("test_metrics") or metrics_json) or test_eval["metrics"]

            history = []
            if model_id == "ann" and (meta.get("train_loss") is not None or meta.get("val_loss") is not None):
                history = [
                    {
                        "model_id": model_id,
                        "epoch": int(meta.get("config", {}).get("epoch", 1)),
                        "train_loss": meta.get("train_loss"),
                        "val_loss": meta.get("val_loss"),
                        "validation_f1": val_metrics.get("f1_macro"),
                    }
                ]

            summary = {
                "id": model_id,
                "name": spec["name"],
                "family": spec["family"],
                "config": meta.get("config", metrics_json.get("best_params", {})),
                "labels": labels,
                "dataset_rows": meta.get("dataset_rows", {"train": 26170, "validation": 3271, "test": 3272}),
                "validation_metrics": val_metrics,
                "test_metrics": test_metrics,
                "inference_available": True,
                "inference_note": None,
            }
            self.models[model_id] = pipeline
            self.summaries[model_id] = summary
            self.details[model_id] = {
                **summary,
                "cross_validation": meta.get("cross_validation"),
                "evaluations": {
                    "validation": val_eval,
                    "test": test_eval,
                },
                "history": history,
            }

    # Dùng predict_proba, chọn nhãn có xác suất lớn nhất và đổi mã nhãn thành tên cảm xúc.
    def predict(self, model_id: str, texts: list[str]) -> list[dict[str, Any]]:
        if model_id not in self.models:
            raise KeyError(f"Không tìm thấy model '{model_id}'")
        pipeline = self.models[model_id]
        cleaned = [clean_text(t) for t in texts]
        probs = pipeline.predict_proba(cleaned)
        classes = [int(c) for c in pipeline.classes_]
        results = []
        for row in probs:
            best_idx = int(row.argmax())
            label = classes[best_idx]
            results.append(
                {
                    "label": label,
                    "sentiment": LABEL_TO_SENTIMENT.get(label, "Trung lập"),
                    "confidence": float(row[best_idx]),
                    "probabilities": {str(lbl): float(p) for lbl, p in zip(classes, row)},
                }
            )
        return results

    # Đo thời gian dự đoán và đóng gói kết quả theo từng mô hình.
    def predict_timed(self, model_id: str, texts: list[str]) -> dict[str, Any]:
        t0 = time.perf_counter()
        preds = self.predict(model_id, texts)
        elapsed = time.perf_counter() - t0
        return {
            "model_id": model_id,
            "predictions": preds,
            "prediction_seconds": elapsed,
            "error": None,
        }
