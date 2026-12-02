# Điểm vào FastAPI đang chạy, đăng ký API cho quán, đánh giá, mô hình và dashboard.
from __future__ import annotations

import time
import unicodedata
from datetime import datetime, timezone, timedelta
from pathlib import Path

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

from .db import get_conn, init_db
from .ml_service import MODEL_ROOT, MLService

VN_TZ = timezone(timedelta(hours=7))

# Tạo ứng dụng và bật CORS để frontend có thể gọi API từ origin khác.
app = FastAPI(title="FoodInsight VN API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Nạp mô hình trước khi khởi tạo SQLite vì dữ liệu mẫu cần được gắn nhãn.
ml_service = MLService()
init_db(ml_service)


class PredictionRequest(BaseModel):
    model_ids: list[str]
    texts: list[str]


class SwitchModelRequest(BaseModel):
    model_id: str


# Kiểm tra tên, độ dài nội dung và số sao ngay khi nhận request.
class CreateReviewRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=80)
    stars: int = Field(..., ge=1, le=5)
    content: str = Field(..., min_length=10, max_length=2000)


# Đọc mô hình đang dùng từ SQLite, lấy mô hình đã nạp đầu tiên nếu cấu hình cũ không hợp lệ.
def _get_active_model(conn) -> str:
    row = conn.execute("SELECT value FROM settings WHERE key = 'active_model'").fetchone()
    if row and row["value"] in ml_service.models:
        return row["value"]
    return next(iter(ml_service.models))


# Tính sao trung bình, tỷ lệ từng cảm xúc và mức độ yêu thích của quán.
def _compute_place_summary(place_row, reviews_rows) -> dict:
    n = len(reviews_rows)
    pos = sum(1 for r in reviews_rows if r["sentiment"] == "Tích cực")
    neu = sum(1 for r in reviews_rows if r["sentiment"] == "Trung lập")
    neg = sum(1 for r in reviews_rows if r["sentiment"] == "Tiêu cực")
    avg_stars = round(sum(r["stars"] for r in reviews_rows) / n, 1) if n else 0.0
    # Thêm 5 lượt trung lập giả định để điểm của quán ít đánh giá bớt cực đoan.
    score = round(100.0 * (pos + 0.5 * neu + 2.5) / (n + 5.0), 1)
    positive_pct = round(100.0 * pos / n) if n else 0
    neutral_pct = round(100.0 * neu / n) if n else 0
    negative_pct = max(0, 100 - positive_pct - neutral_pct) if n else 0

    # Từ 5 đánh giá mới xếp mức yêu thích theo ngưỡng điểm 40 và 65.
    if n < 5:
        level = "insufficient"
        sentiment_label = "Trung lập"
    elif score >= 65:
        level = "high"
        sentiment_label = "Tích cực"
    elif score >= 40:
        level = "medium"
        sentiment_label = "Trung lập"
    else:
        level = "low"
        sentiment_label = "Tiêu cực"

    return {
        "id": place_row["id"],
        "name": place_row["name"],
        "location": place_row["location"],
        "address": place_row["address"],
        "description": place_row["description"],
        "phone": place_row["phone"],
        "category": place_row["category"],
        "tags": place_row["tags"],
        "amenities": place_row["amenities"],
        "rating": avg_stars,
        "reviews": n,
        "positive": positive_pct,
        "neutral": neutral_pct,
        "negative": negative_pct,
        "popularity_score": score,
        "popularity_level": level,
        "price": place_row["price"],
        "hours": place_row["hours"],
        "sentiment": sentiment_label,
        "image": place_row["image"],
        "x": place_row["x"],
        "y": place_row["y"],
        "latitude": place_row["latitude"],
        "longitude": place_row["longitude"],
    }


# Bỏ dấu và chuyển chữ thường để tìm kiếm tiếng Việt dễ hơn.
def _norm_text(value: str) -> str:
    nfd = unicodedata.normalize("NFD", value)
    stripped = "".join(ch for ch in nfd if unicodedata.category(ch) != "Mn")
    return stripped.replace("đ", "d").replace("Đ", "D").lower().strip()


# Bỏ tiền tố tỉnh/thành phố và thống nhất cách viết tên TP.HCM.
def _norm_city(value: str) -> str:
    n = _norm_text(value)
    for prefix in ("thanh pho ", "tinh ", "tp. ", "tp "):
        if n.startswith(prefix):
            n = n[len(prefix):].strip()
    return "ho chi minh" if n in {"hcm", "tp.hcm"} else n


# Đổi ngày sang dạng ngày/tháng/năm và chuẩn hóa dữ liệu review để trả cho frontend.
def _format_review(r) -> dict:
    parts = r["created_at"].split("-")
    date_vn = f"{parts[2]}/{parts[1]}/{parts[0]}" if len(parts) == 3 else r["created_at"]
    return {
        "id": r["id"],
        "initials": r["initials"],
        "name": r["name"],
        "stars": r["stars"],
        "date": date_vn,
        "created_at": r["created_at"],
        "content": r["content"],
        "sentiment": r["sentiment"],
        "raw_label": r["raw_label"],
        "model_key": r["model_key"],
        "is_demo": bool(r["is_demo"]),
    }


# Kiểm tra API hoạt động và trả mô hình đang dùng cùng các mô hình đã nạp.
@app.get("/api/v1/health")
def health():
    conn = get_conn()
    try:
        active = _get_active_model(conn)
    finally:
        conn.close()
    return {"status": "ok", "active_model": active, "loaded_models": list(ml_service.models.keys())}


# Trả danh sách mô hình, nhóm thuật toán và lỗi nạp nếu có.
@app.get("/api/v1/models")
def list_models():
    conn = get_conn()
    try:
        active = _get_active_model(conn)
    finally:
        conn.close()
    models = list(ml_service.summaries.values())
    families = sorted({m["family"] for m in models})
    return {"models": models, "families": families, "issues": ml_service.issues, "active_model": active}


# Trả cấu hình và kết quả đánh giá của một mô hình theo ID.
@app.get("/api/v1/models/{model_id}")
def get_model_detail(model_id: str):
    if model_id not in ml_service.details:
        raise HTTPException(status_code=404, detail=f"Không tìm thấy model '{model_id}'")
    return ml_service.details[model_id]


# Dự đoán lại mọi review bằng mô hình mới, rồi lưu nhãn và lựa chọn mô hình trong cùng giao dịch.
@app.post("/api/v1/models/switch")
def switch_model(req: SwitchModelRequest):
    if req.model_id not in ml_service.models:
        raise HTTPException(status_code=404, detail=f"Không tìm thấy model '{req.model_id}'")
    t0 = time.perf_counter()
    counts = {"Tích cực": 0, "Trung lập": 0, "Tiêu cực": 0}
    items = []
    conn = get_conn()
    try:
        rows = conn.execute(
            """
            SELECT r.id, r.content, r.stars, p.name AS place_name
            FROM reviews r
            JOIN places p ON p.id = r.place_id
            ORDER BY r.id DESC
            """
        ).fetchall()
        if rows:
            preds = ml_service.predict(req.model_id, [r["content"] for r in rows])
            updates = []
            for r, pred in zip(rows, preds):
                counts[pred["sentiment"]] = counts.get(pred["sentiment"], 0) + 1
                updates.append((pred["label"], pred["sentiment"], req.model_id, r["id"]))
                items.append(
                    {
                        "id": r["id"],
                        "place_name": r["place_name"],
                        "stars": r["stars"],
                        "content": r["content"],
                        "raw_label": pred["label"],
                        "sentiment": pred["sentiment"],
                        "confidence": round(pred["confidence"], 4),
                    }
                )
            conn.executemany(
                "UPDATE reviews SET raw_label = ?, sentiment = ?, model_key = ? WHERE id = ?",
                updates,
            )
        conn.execute(
            "INSERT INTO settings (key, value) VALUES ('active_model', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
            (req.model_id,),
        )
        conn.commit()
    finally:
        conn.close()
    return {
        "active_model": req.model_id,
        "updated_reviews": len(rows),
        "elapsed_seconds": round(time.perf_counter() - t0, 3),
        "sentiment_counts": counts,
        "items": items,
    }


# Chạy thử các mô hình được chọn trên nội dung nhập vào và trả kết quả theo từng mô hình.
@app.post("/api/v1/predictions")
def predict(req: PredictionRequest):
    texts = [t.strip() for t in req.texts if t.strip()]
    if not texts:
        raise HTTPException(status_code=422, detail="Nội dung review không được để trống.")
    results = []
    for mid in req.model_ids:
        if mid not in ml_service.models:
            results.append({"model_id": mid, "predictions": [], "prediction_seconds": 0.0, "error": f"Model '{mid}' chưa nạp."})
        else:
            results.append(ml_service.predict_timed(mid, texts))
    return {"results": results}


# Trả file báo cáo hoặc ảnh đánh giá từ thư mục kết quả mô hình.
@app.get("/api/v1/artifacts/{model_id}/{file_path:path}")
def get_artifact(model_id: str, file_path: str):
    base = (MODEL_ROOT / model_id).resolve()
    target = (base / file_path).resolve()
    if not str(target).startswith(str(base)) or not target.is_file():
        raise HTTPException(status_code=404, detail="Không tìm thấy file artifact.")
    return FileResponse(target)


# Gom review theo quán, tính thống kê, rồi lọc và sắp xếp danh sách theo tham số.
@app.get("/api/v1/places")
def list_places(
    q: str = Query(default=""),
    city: str = Query(default=""),
    area: str = Query(default=""),
    min_rating: float = Query(default=0.0, ge=0.0, le=5.0),
    sentiment: str = Query(default=""),
    sort: str = Query(default=""),
):
    conn = get_conn()
    try:
        places = conn.execute("SELECT * FROM places ORDER BY id").fetchall()
        reviews = conn.execute("SELECT * FROM reviews ORDER BY id DESC").fetchall()
    finally:
        conn.close()
    by_place: dict[int, list] = {}
    for r in reviews:
        by_place.setdefault(r["place_id"], []).append(r)

    items = [_compute_place_summary(p, by_place.get(p["id"], [])) for p in places]
    nq = _norm_text(q)
    if nq:
        items = [p for p in items if nq in _norm_text(f"{p['name']} {p['location']}")]
    if city and city != "Tất cả tỉnh thành":
        target_city = _norm_city(city)
        items = [p for p in items if _norm_city(p["location"].split(",")[-1]) == target_city]
    if area and area != "Tất cả khu vực":
        items = [p for p in items if p["location"].startswith(f"{area},")]
    if min_rating > 0:
        items = [p for p in items if p["rating"] >= min_rating]
    if sentiment and sentiment != "Tất cả":
        items = [p for p in items if p["sentiment"] == sentiment]

    if sort in {"rating", "positive", "reviews", "popularity_score"}:
        items.sort(key=lambda x: x[sort], reverse=True)
    return items


# Lọc đánh giá theo số sao hoặc cảm xúc và phân trang bằng limit/offset.
@app.get("/api/v1/places/{place_id}/reviews")
def list_place_reviews(
    place_id: int,
    stars: int = Query(default=0, ge=0, le=5),
    sentiment: str = Query(default=""),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
):
    conn = get_conn()
    try:
        place = conn.execute("SELECT id FROM places WHERE id = ?", (place_id,)).fetchone()
        if not place:
            raise HTTPException(status_code=404, detail="Không tìm thấy địa điểm.")
        clauses = ["place_id = ?"]
        params: list = [place_id]
        if stars > 0:
            clauses.append("stars = ?")
            params.append(stars)
        if sentiment and sentiment != "Tất cả":
            clauses.append("sentiment = ?")
            params.append(sentiment)
        where_sql = " AND ".join(clauses)
        total = conn.execute(f"SELECT COUNT(*) FROM reviews WHERE {where_sql}", params).fetchone()[0]
        rows = conn.execute(
            f"SELECT * FROM reviews WHERE {where_sql} ORDER BY id DESC LIMIT ? OFFSET ?",
            [*params, limit, offset],
        ).fetchall()
    finally:
        conn.close()
    return {"total": total, "items": [_format_review(r) for r in rows]}


# Lấy thông tin quán, thực đơn, đánh giá và mô hình đang dùng.
@app.get("/api/v1/places/{place_id}")
def get_place_detail(place_id: int):
    conn = get_conn()
    try:
        place = conn.execute("SELECT * FROM places WHERE id = ?", (place_id,)).fetchone()
        if not place:
            raise HTTPException(status_code=404, detail="Không tìm thấy địa điểm.")
        reviews = conn.execute("SELECT * FROM reviews WHERE place_id = ? ORDER BY id DESC", (place_id,)).fetchall()
        menu = conn.execute(
            "SELECT id, name, description, price_vnd, sort_order, image FROM menu_items WHERE place_id = ? ORDER BY sort_order",
            (place_id,),
        ).fetchall()
        active_model = _get_active_model(conn)
    finally:
        conn.close()
    return {
        "place": _compute_place_summary(place, reviews),
        "reviews": [_format_review(r) for r in reviews],
        "menu": [dict(item) for item in menu],
        "active_model": active_model,
    }


# Dùng mô hình hiện tại gắn nhãn nội dung, lưu review và tính lại thống kê quán.
@app.post("/api/v1/places/{place_id}/reviews")
def create_review(place_id: int, req: CreateReviewRequest):
    name = req.name.strip()
    content = req.content.strip()
    if len(content) < 10:
        raise HTTPException(status_code=422, detail="Đánh giá cần ít nhất 10 ký tự.")
    initials = "".join(p[0] for p in name.split()[-2:]).upper() or "KH"
    created_at = datetime.now(VN_TZ).strftime("%Y-%m-%d")

    conn = get_conn()
    try:
        place = conn.execute("SELECT * FROM places WHERE id = ?", (place_id,)).fetchone()
        if not place:
            raise HTTPException(status_code=404, detail="Không tìm thấy địa điểm.")
        active_model = _get_active_model(conn)
        pred = ml_service.predict(active_model, [content])[0]
        cur = conn.execute(
            """
            INSERT INTO reviews (place_id, initials, name, stars, content, raw_label, sentiment, model_key, created_at, is_demo)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
            """,
            (place_id, initials, name, req.stars, content, pred["label"], pred["sentiment"], active_model, created_at),
        )
        conn.commit()
        new_row = conn.execute("SELECT * FROM reviews WHERE id = ?", (cur.lastrowid,)).fetchone()
        all_reviews = conn.execute("SELECT * FROM reviews WHERE place_id = ? ORDER BY id DESC", (place_id,)).fetchall()
    finally:
        conn.close()

    return {
        "review": _format_review(new_row),
        "place": _compute_place_summary(place, all_reviews),
        "prediction": pred,
    }


# Lọc theo quán, tỉnh, từ khóa hoặc ngày và tổng hợp số liệu cho dashboard.
@app.get("/api/v1/analytics/dashboard")
def get_dashboard(
    place_id: int = Query(default=0, ge=0),
    city: str = Query(default=""),
    q: str = Query(default=""),
    date_from: str = Query(default=""),
    date_to: str = Query(default=""),
):
    conn = get_conn()
    try:
        all_places = conn.execute("SELECT * FROM places ORDER BY id").fetchall()
        if place_id > 0:
            places = [p for p in all_places if p["id"] == place_id]
        else:
            places = all_places
            if city and city != "Toàn quốc":
                target_city = _norm_city(city)
                places = [p for p in places if _norm_city(p["location"].split(",")[-1]) == target_city]
            nq = _norm_text(q)
            if nq:
                places = [p for p in places if nq in _norm_text(f"{p['name']} {p['location']}")]

        place_ids = [p["id"] for p in places]
        clauses = []
        params: list = []
        if place_ids:
            placeholders = ",".join("?" for _ in place_ids)
            clauses.append(f"place_id IN ({placeholders})")
            params.extend(place_ids)
        else:
            clauses.append("1 = 0")
        if date_from:
            clauses.append("created_at >= ?")
            params.append(date_from)
        if date_to:
            clauses.append("created_at <= ?")
            params.append(date_to)
        where_sql = f"WHERE {' AND '.join(clauses)}" if clauses else ""
        reviews = conn.execute(f"SELECT * FROM reviews {where_sql}", params).fetchall()
        active_model = _get_active_model(conn)
    finally:
        conn.close()

    by_place: dict[int, list] = {}
    for r in reviews:
        by_place.setdefault(r["place_id"], []).append(r)

    place_summaries = [_compute_place_summary(p, by_place.get(p["id"], [])) for p in places]
    total_reviews = len(reviews)
    pos_count = sum(1 for r in reviews if r["sentiment"] == "Tích cực")
    neu_count = sum(1 for r in reviews if r["sentiment"] == "Trung lập")
    neg_count = sum(1 for r in reviews if r["sentiment"] == "Tiêu cực")

    provinces: dict[str, list[float]] = {}
    for p in place_summaries:
        city = p["location"].split(",")[-1].strip()
        provinces.setdefault(city, []).append(p["rating"])

    timeline_map: dict[str, int] = {}
    for r in reviews:
        ym = r["created_at"][:7]
        timeline_map[ym] = timeline_map.get(ym, 0) + 1
    timeline = [{"month": k, "count": v} for k, v in sorted(timeline_map.items())]

    return {
        "active_model": active_model,
        "kpis": {
            "total_places": len(place_summaries),
            "total_reviews": total_reviews,
            "positive_rate": round(100.0 * pos_count / total_reviews, 1) if total_reviews else 0.0,
            "province_count": len(provinces),
        },
        "sentiment": {
            "positive": pos_count,
            "neutral": neu_count,
            "negative": neg_count,
            "positive_pct": round(100.0 * pos_count / total_reviews, 1) if total_reviews else 0.0,
            "neutral_pct": round(100.0 * neu_count / total_reviews, 1) if total_reviews else 0.0,
            "negative_pct": round(100.0 * neg_count / total_reviews, 1) if total_reviews else 0.0,
        },
        "top_places": sorted(place_summaries, key=lambda x: x["popularity_score"], reverse=True),
        "timeline": timeline,
        "provinces": [
            {"name": city, "avg_rating": round(sum(vals) / len(vals), 2)}
            for city, vals in sorted(provinces.items(), key=lambda item: sum(item[1]) / len(item[1]), reverse=True)
        ],
    }
