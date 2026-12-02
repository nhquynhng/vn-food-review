# Kiểm thử tích hợp API đang chạy bằng SQLite tạm.
from pathlib import Path
from fastapi.testclient import TestClient

from backend.app import db, main


# Kiểm tra danh mục mô hình, dữ liệu quán, gửi review, đổi mô hình và số liệu dashboard.
def test_full_api_flow(tmp_path: Path, monkeypatch):
    monkeypatch.setattr(db, "DB_PATH", tmp_path / "test.db")
    db.init_db(main.ml_service)
    client = TestClient(main.app)

    assert client.get("/api/v1/health").status_code == 200

    catalog = client.get("/api/v1/models").json()
    assert {"svm", "dt", "ann"}.issubset({m["id"] for m in catalog["models"]})

    svm_detail = client.get("/api/v1/models/svm").json()
    assert "confusion_matrix.png" in svm_detail["evaluations"]["test"]["artifacts"]
    assert svm_detail["evaluations"]["validation"]["confusion_matrix"] is not None
    assert svm_detail["evaluations"]["test"]["confusion_matrix"] is not None
    assert client.get("/api/v1/artifacts/svm/test/confusion_matrix.png").status_code == 200

    dt_detail = client.get("/api/v1/models/dt").json()
    assert dt_detail["evaluations"]["test"]["confusion_matrix"] is not None

    ann_detail = client.get("/api/v1/models/ann").json()
    assert ann_detail["evaluations"]["test"]["confusion_matrix"] is not None

    knn_detail = client.get("/api/v1/models/knn").json()
    assert knn_detail["config"]["k"] == 11
    assert knn_detail["cross_validation"]["folds"] == 10
    for split, accuracy, sample_count in (
        ("validation", 0.7636808315499847, 3271),
        ("test", 0.7484718826405868, 3272),
    ):
        evaluation = knn_detail["evaluations"][split]
        assert evaluation["metrics"]["accuracy"] == accuracy
        assert sum(map(sum, evaluation["confusion_matrix"])) == sample_count
        artifact = evaluation["artifacts"]["confusion_matrix.png"]
        assert artifact == f"/api/v1/artifacts/knn/result_20261203/{split}/confusion_matrix.png"
        assert client.get(artifact).status_code == 200
    assert client.get("/api/v1/artifacts/knn/result_20261202/test/metrics.json").status_code == 404
    knn_prediction = client.post(
        "/api/v1/predictions", json={"model_ids": ["knn"], "texts": ["Món ăn rất ngon, phục vụ nhiệt tình!"]}
    ).json()["results"][0]
    assert knn_prediction["error"] is None
    assert knn_prediction["predictions"][0]["label"] in knn_detail["labels"]

    places = client.get("/api/v1/places").json()
    assert len(places) == 6
    assert "latitude" in places[0] and "longitude" in places[0]

    assert client.get("/api/v1/places/1").json()["menu"] == []
    conn = db.get_conn()
    try:
        with conn:
            conn.execute(
                "UPDATE places SET address = ?, description = ?, latitude = ? WHERE id = 1",
                ("Địa chỉ mẫu", "Mô tả mẫu", 21.0336),
            )
            conn.executemany(
                "INSERT INTO menu_items (place_id, name, price_vnd, sort_order, image) VALUES (1, ?, ?, ?, ?)",
                [("Trà đá", 5000, 2, None), ("Phở bò", 45000, 1, "/images/food/pho/1.jpg")],
            )
    finally:
        conn.close()
    db.init_db(main.ml_service)
    detail = client.get("/api/v1/places/1").json()
    assert detail["place"]["address"] == "Địa chỉ mẫu"
    assert detail["place"]["description"] == "Mô tả mẫu"
    assert detail["place"]["latitude"] == 21.0336
    assert [item["name"] for item in detail["menu"]] == ["Phở bò", "Trà đá"]
    assert [item["image"] for item in detail["menu"]] == ["/images/food/pho/1.jpg", None]

    filtered_places = client.get("/api/v1/places", params={"city": "Cần Thơ"}).json()
    assert len(filtered_places) == 2

    reviews_page = client.get("/api/v1/places/1/reviews", params={"stars": 5}).json()
    assert reviews_page["total"] >= 1

    res = client.post(
        "/api/v1/places/1/reviews",
        json={"name": "Tester", "stars": 5, "content": "Món ăn rất ngon, phục vụ nhiệt tình!"},
    )
    assert res.status_code == 200
    assert res.json()["review"]["sentiment"] == "Tích cực"

    switched = client.post("/api/v1/models/switch", json={"model_id": "dt"})
    assert switched.status_code == 200
    assert switched.json()["active_model"] == "dt"
    assert switched.json()["updated_reviews"] == 37

    dash = client.get("/api/v1/analytics/dashboard").json()
    assert dash["kpis"]["total_reviews"] == 37
    assert dash["active_model"] == "dt"

    dash_p1 = client.get("/api/v1/analytics/dashboard", params={"place_id": 1}).json()
    assert dash_p1["kpis"]["total_reviews"] == 7

    knn_switch = client.post("/api/v1/models/switch", json={"model_id": "knn"})
    assert knn_switch.status_code == 200
    assert knn_switch.json()["active_model"] == "knn"
    assert knn_switch.json()["updated_reviews"] == 37
