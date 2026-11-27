"""Kiểm tra API bằng pipeline thật nhỏ, không phải model giả."""
import csv
import importlib.metadata
import json
from pathlib import Path
import tempfile
import unittest

import joblib
from fastapi.testclient import TestClient
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import make_pipeline

from app.main import create_app


class ModelApiTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        pipeline = make_pipeline(TfidfVectorizer(), MultinomialNB())
        pipeline.fit(["đồ ăn dở tệ", "món ngon tốt", "món bình thường"] * 3, [0, 1, 2] * 3)
        folder = self.root / "ketqua_nb_20261127_143025"
        folder.mkdir()
        joblib.dump(pipeline, folder / "model.joblib")
        versions = {p: importlib.metadata.version(p) for p in ("numpy", "scipy", "scikit-learn", "joblib", "threadpoolctl")}
        info = {"model": "nb", "config": {}, "labels": [0, 1, 2], "dependencies": versions,
                "dataset_rows": {"train": 9, "validation": 3, "test": 3}, "evaluation_complete": True,
                "test_metrics": {"accuracy": 2/3, "f1_macro": 0.6, "mse": 0.1},
                "validation_metrics": {"accuracy": 1, "f1_macro": 1}}
        (folder / "metadata.json").write_text(json.dumps(info), encoding="utf-8")
        for split in ("validation", "test"):
            reports = folder / split
            reports.mkdir()
            with (reports / "predictions.csv").open("w", encoding="utf-8-sig", newline="") as handle:
                writer = csv.DictWriter(handle, fieldnames=["label", "prediction"])
                writer.writeheader()
                writer.writerows([{"label": 0, "prediction": 0}, {"label": 1, "prediction": 1}, {"label": 2, "prediction": 1}])
            (reports / "classification_report.json").write_text(json.dumps({str(i): {"support": 1} for i in range(3)}))
            (reports / "confusion_matrix.png").write_bytes(b"\x89PNG\r\n\x1a\nfixture")
        self.folder = folder
        self.client_context = TestClient(create_app(self.root))
        self.client = self.client_context.__enter__()
        self.addCleanup(self.client_context.__exit__, None, None, None)
        self.model_id = folder.name

    def test_catalog_reports_and_safe_artifacts(self):
        response = self.client.get("/api/v1/models")
        self.assertEqual(response.status_code, 200)
        model = response.json()["models"][0]
        self.assertEqual(model["family"], "nb")
        self.assertTrue(model["inference_available"])
        self.assertEqual(model["test_metrics"]["mse"], 0.1)
        detail = self.client.get(f"/api/v1/models/{self.model_id}").json()
        self.assertEqual(detail["evaluations"]["test"]["confusion_matrix"], [[1, 0, 0], [0, 1, 0], [0, 1, 0]])
        self.assertEqual(detail["evaluations"]["test"]["sample_count"], 3)
        self.assertEqual(detail["labels"], [0, 1, 2])
        image = self.client.get(f"/api/v1/models/{self.model_id}/artifacts/test/confusion_matrix.png")
        self.assertEqual(image.status_code, 200)
        self.assertEqual(image.headers["content-type"], "image/png")
        self.assertEqual(self.client.get(f"/api/v1/models/{self.model_id}/artifacts/test/model.joblib").status_code, 404)
        self.assertEqual(self.client.get("/api/v1/models/missing").status_code, 404)

    def test_prediction_uses_saved_pipeline_and_reuses_cache(self):
        payload = {"model_ids": [self.model_id], "texts": ["món ngon", "đồ ăn tệ"]}
        result = self.client.post("/api/v1/predictions", json=payload)
        self.assertEqual(result.status_code, 200)
        predictions = result.json()["results"][0]
        self.assertIsNone(predictions["error"])
        expected = joblib.load(self.folder / "model.joblib").predict(payload["texts"])
        self.assertEqual([p["label"] for p in predictions["predictions"]], expected.tolist())
        for prediction in predictions["predictions"]:
            self.assertAlmostEqual(sum(prediction["probabilities"].values()), 1)
        registry = self.client.app.state.registry
        first = registry.predictor(self.model_id)
        self.assertIs(first, registry.predictor(self.model_id))
        self.assertEqual(self.client.post("/api/v1/predictions", json={"model_ids": [self.model_id], "texts": [" "]}).status_code, 422)
        self.assertEqual(self.client.post("/api/v1/predictions", json={"model_ids": ["missing"], "texts": ["review"]}).status_code, 404)

    def test_incompatible_model_still_has_reports(self):
        info = json.loads((self.folder / "metadata.json").read_text())
        info["dependencies"]["scikit-learn"] = "0.0.0"
        (self.folder / "metadata.json").write_text(json.dumps(info))
        with TestClient(create_app(self.root)) as client:
            self.assertFalse(client.get("/api/v1/models").json()["models"][0]["inference_available"])
            self.assertEqual(client.get(f"/api/v1/models/{self.model_id}").status_code, 200)
            result = client.post("/api/v1/predictions", json={"model_ids": [self.model_id], "texts": ["món ngon"]})
            self.assertIsNotNone(result.json()["results"][0]["error"])

    def test_history_keeps_epochs_from_the_same_training_run(self):
        original = json.loads((self.folder / "metadata.json").read_text())
        for epoch, stamp in ((1, "20261127_143025"), (2, "20261127_143025"), (1, "20261127_150000")):
            folder = self.root / f"ketqua_ann32_epoch{epoch}_{stamp}"
            folder.mkdir()
            info = {**original, "model": "ann", "config": {"hidden_units": 32, "epoch": epoch}, "train_loss": 0.5 / epoch, "val_loss": 0.6 / epoch}
            (folder / "metadata.json").write_text(json.dumps(info))
        with TestClient(create_app(self.root)) as client:
            detail = client.get("/api/v1/models/ketqua_ann32_epoch1_20261127_143025").json()
            self.assertEqual([p["epoch"] for p in detail["history"]], [1, 2])


if __name__ == "__main__":
    unittest.main()
