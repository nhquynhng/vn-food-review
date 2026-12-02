# Chứa test cho bộ dự đoán tách riêng, gồm test gọi create_app từ kiến trúc cũ.
"""Kiểm tra prediction_service, router predict, preprocessing và database connection."""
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

from app.database.connection import get_connection, init_db
from app.main import create_app
from app.utils.preprocessing import normalize_text, preprocess_texts


class PredictModuleTests(unittest.TestCase):
    # Tạo checkpoint Naive Bayes nhỏ trong thư mục tạm để kiểm thử.
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)

        pipeline = make_pipeline(TfidfVectorizer(), MultinomialNB())
        pipeline.fit(["đồ ăn dở tệ", "món ngon tuyệt", "món tạm ổn"] * 3, [0, 1, 2] * 3)
        folder = self.root / "ketqua_nb_20261127_143025"
        folder.mkdir()
        joblib.dump(pipeline, folder / "model.joblib")

        versions = {
            p: importlib.metadata.version(p)
            for p in ("numpy", "scipy", "scikit-learn", "joblib", "threadpoolctl")
        }
        info = {
            "model": "nb",
            "config": {},
            "labels": [0, 1, 2],
            "dependencies": versions,
            "dataset_rows": {"train": 9, "validation": 3, "test": 3},
            "validation_metrics": {"accuracy": 1.0, "f1_macro": 1.0},
            "test_metrics": {"accuracy": 0.67, "f1_macro": 0.6},
        }
        (folder / "metadata.json").write_text(json.dumps(info), encoding="utf-8")
        self.model_id = folder.name

    # Kiểm tra chuẩn hóa tiếng Việt, khoảng trắng và lỗi khi review rỗng.
    def test_preprocessing_normalizes_unicode_and_whitespace(self):
        decomposed = "Mo\u0301n   a\u0306n   ngon\n\tnhie\u0302\u0300u"
        self.assertEqual(normalize_text(decomposed), "Món ăn ngon nhiều")
        self.assertEqual(preprocess_texts(["  Phở   bò  "]), ["Phở bò"])
        with self.assertRaises(ValueError):
            preprocess_texts(["   \t\n "])

    # Kiểm tra dự đoán hàng loạt, gộp ID mô hình trùng và tổng xác suất.
    def test_predict_endpoint_handles_normalized_text_and_deduplicates_models(self):
        with TestClient(create_app(self.root)) as client:
            health = client.get("/api/v1/health")
            self.assertEqual(health.status_code, 200)
            self.assertEqual(health.json(), {"status": "ok", "model_count": 1})

            response = client.post(
                "/api/v1/predictions",
                json={
                    "model_ids": [self.model_id, self.model_id],
                    "texts": ["  món   ngon\ttuyệt  ", "đồ ăn dở tệ"],
                },
            )
            self.assertEqual(response.status_code, 200)
            body = response.json()
            self.assertEqual(len(body["results"]), 1)
            result = body["results"][0]
            self.assertEqual(result["model_id"], self.model_id)
            self.assertIsNone(result["error"])
            self.assertEqual(len(result["predictions"]), 2)
            for item in result["predictions"]:
                self.assertIn(item["label"], [0, 1, 2])
                self.assertAlmostEqual(sum(item["probabilities"].values()), 1.0, places=5)

    # Kiểm tra tạo bảng nhật ký, ghi và đọc kết quả dự đoán.
    def test_sqlite_connection_and_init_db(self):
        db_file = self.root / "test.db"
        db_url = f"sqlite:///{db_file.as_posix()}"
        init_db(db_url)
        with get_connection(db_url) as conn:
            conn.execute(
                "INSERT INTO prediction_logs (model_id, review_text, predicted_label, confidence) VALUES (?, ?, ?, ?)",
                (self.model_id, "món ngon", 1, 0.92),
            )
            row = conn.execute("SELECT model_id, review_text, predicted_label FROM prediction_logs").fetchone()
        self.assertIsNotNone(row)
        self.assertEqual(row["model_id"], self.model_id)
        self.assertEqual(row["review_text"], "món ngon")
        self.assertEqual(row["predicted_label"], 1)


if __name__ == "__main__":
    unittest.main()
