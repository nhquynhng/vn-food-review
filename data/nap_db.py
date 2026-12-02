import argparse
import csv
import json
import sqlite3
import sys
import tempfile
from contextlib import closing
from datetime import date
from pathlib import Path

from gan_anh import assign_images, assign_missing_covers

DATA_DIR = Path(__file__).resolve().parent
PROJECT_DIR = DATA_DIR.parent
TARGET = PROJECT_DIR / "backend" / "data" / "foodinsight.db"
sys.path.insert(0, str(PROJECT_DIR / "backend"))

HEADERS = {
    "places.csv": "id,name,location,address,description,latitude,longitude,price,hours,image",
    "menu_items.csv": "place_id,name,description,price_vnd,sort_order",
    "reviews.csv": "place_id,name,stars,content,created_at",
}
PLACE_FIELDS = ("phone", "category", "tags", "amenities")


def read_csv(folder, name, optional):
    path = folder / name
    if optional and not path.exists():
        return []
    with path.open(encoding="utf-8-sig", newline="") as file:
        reader = csv.DictReader(file)
        required = HEADERS[name].split(",")
        allowed = required + list(PLACE_FIELDS) if name == "places.csv" else required
        if (reader.fieldnames is None or not set(required).issubset(reader.fieldnames)
                or not set(reader.fieldnames).issubset(allowed)
                or len(reader.fieldnames) != len(set(reader.fieldnames))):
            raise ValueError(f"{path.name}: header phải là {HEADERS[name]}")
        rows = []
        for row in reader:
            if None in row or None in row.values():
                raise ValueError(f"{path.name}:{reader.line_num}: sai số cột")
            if name == "places.csv":
                row.update({field: row.get(field, "").strip() for field in PLACE_FIELDS})
            rows.append(row)
        return rows


def review_parameters(reviews, model_key):
    if not reviews:
        return []
    from app.ml_service import MLService

    for row in reviews:
        row["name"] = row["name"].strip()
        row["content"] = row["content"].strip()
        if not 1 <= len(row["name"]) <= 80 or not 10 <= len(row["content"]) <= 2000:
            raise ValueError("reviews.csv: tên phải dài 1–80 ký tự, nội dung 10–2.000 ký tự")
        if int(row["stars"]) not in range(1, 6):
            raise ValueError("reviews.csv: số sao phải là số nguyên từ 1 đến 5")
        if date.fromisoformat(row["created_at"]).isoformat() != row["created_at"]:
            raise ValueError("reviews.csv: ngày phải theo YYYY-MM-DD")

    model = MLService()
    if model_key not in model.models:
        raise ValueError(f"Không nạp được model đang chọn: {model_key}")
    predictions = model.predict(model_key, [row["content"] for row in reviews])
    return [
        {
            **row,
            "initials": "".join(part[0] for part in row["name"].split()[-2:]).upper(),
            "raw_label": pred["label"],
            "sentiment": pred["sentiment"],
            "model_key": model_key,
        }
        for row, pred in zip(reviews, predictions, strict=True)
    ]


def insert_rows(db, places, menu_items, reviews, model_key):
    for field in PLACE_FIELDS:
        if field not in {row[1] for row in db.execute("PRAGMA table_info(places)")}:
            db.execute(f"ALTER TABLE places ADD COLUMN {field} TEXT")
    db.executemany("""
        INSERT INTO places (id, name, location, address, description, latitude,
            longitude, price, hours, image, phone, category, tags, amenities)
        VALUES (:id, :name, :location, :address, :description, :latitude,
            :longitude, :price, :hours, :image, :phone, :category, :tags, :amenities)
    """, places)
    db.executemany("""
        INSERT INTO menu_items (place_id, name, description, price_vnd, sort_order)
        VALUES (:place_id, :name, :description, :price_vnd, :sort_order)
    """, menu_items)
    return db.executemany("""
        INSERT INTO reviews (place_id, initials, name, stars, content,
            raw_label, sentiment, model_key, created_at)
        SELECT :place_id, :initials, :name, :stars, :content,
            :raw_label, :sentiment, :model_key, :created_at
        WHERE NOT EXISTS (
            SELECT 1 FROM reviews
            WHERE place_id = :place_id AND name = :name AND stars = :stars
              AND content = :content AND created_at = :created_at
        )
    """, review_parameters(reviews, model_key)).rowcount


def update_place_info(db, path):
    with path.open(encoding="utf-8-sig", newline="") as file:
        reader = csv.DictReader(file)
        expected = ["id", *PLACE_FIELDS]
        if reader.fieldnames != expected:
            raise ValueError(f"Header phải là {','.join(expected)}")
        rows = list(reader)
    seen = set()
    existing = {row[0] for row in db.execute("SELECT id FROM places")}
    for row in rows:
        if None in row or None in row.values():
            raise ValueError("places_info.csv: sai số cột")
        row["id"] = int(row["id"])
        if row["id"] in seen:
            raise ValueError(f"ID bị trùng trong CSV: {row['id']}")
        if row["id"] not in existing:
            raise ValueError(f"ID quán chưa tồn tại: {row['id']}")
        seen.add(row["id"])
        for field in PLACE_FIELDS:
            row[field] = row[field].strip()
        for field in ("tags", "amenities"):
            if row[field].startswith("["):
                values = json.loads(row[field])
                if not isinstance(values, list) or not all(isinstance(value, str) for value in values):
                    raise ValueError(f"{field} phải là mảng chuỗi tại ID {row['id']}")
                row[field] = json.dumps(values, ensure_ascii=False)
    cols = {row[1] for row in db.execute("PRAGMA table_info(places)")}
    for field in PLACE_FIELDS:
        if field not in cols:
            db.execute(f"ALTER TABLE places ADD COLUMN {field} TEXT")
    db.executemany("""
        UPDATE places
        SET phone = :phone, category = :category, tags = :tags, amenities = :amenities
        WHERE id = :id
    """, rows)
    return len(rows)


def main():
    parser = argparse.ArgumentParser(description="Nạp CSV vào FoodInsight VN")
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument("--bo-sung", type=Path, metavar="THU_MUC_CSV")
    modes.add_argument("--cap-nhat-thong-tin", type=Path, metavar="PLACES_INFO_CSV")
    args = parser.parse_args()
    if args.cap_nhat_thong_tin:
        if not TARGET.is_file():
            parser.error(f"Chưa có database: {TARGET}")
        try:
            with closing(sqlite3.connect(TARGET)) as db, db:
                db.execute("BEGIN IMMEDIATE")
                count = update_place_info(db, args.cap_nhat_thong_tin)
        except (OSError, ValueError, sqlite3.Error) as error:
            raise SystemExit(f"Cập nhật thất bại: {error}") from error
        print(f"Đã cập nhật 4 trường thông tin cho {count} quán.")
        return
    folder = args.bo_sung or DATA_DIR
    if args.bo_sung and not TARGET.is_file():
        parser.error(f"Chưa có database để nạp bổ sung: {TARGET}")
    if not args.bo_sung and TARGET.exists():
        parser.error(f"Database đã tồn tại: {TARGET}. Dùng --bo-sung để nạp thêm.")

    try:
        places, menu_items, reviews = (
            read_csv(folder, filename, optional=bool(args.bo_sung)) for filename in HEADERS
        )
        if args.bo_sung and not (places or menu_items or reviews):
            raise ValueError(f"Không có dòng dữ liệu để nạp trong {folder}")

        if args.bo_sung:
            with closing(sqlite3.connect(TARGET)) as db, db:
                db.execute("PRAGMA foreign_keys = ON")
                db.execute("BEGIN IMMEDIATE")
                setting = db.execute("SELECT value FROM settings WHERE key = 'active_model'").fetchone()
                if setting is None:
                    raise ValueError("Thiếu settings.active_model trong database")
                inserted = insert_rows(db, places, menu_items, reviews, setting[0])
                assign_images(db)
                assign_missing_covers(db)
        else:
            TARGET.parent.mkdir(parents=True, exist_ok=True)
            with tempfile.TemporaryDirectory(dir=TARGET.parent) as folder:
                draft = Path(folder) / TARGET.name
                with closing(sqlite3.connect(draft)) as db:
                    db.execute("PRAGMA foreign_keys = ON")
                    db.executescript((DATA_DIR / "schema.sql").read_text(encoding="utf-8"))
                    with db:
                        inserted = insert_rows(db, places, menu_items, reviews, "svm")
                        db.execute("INSERT INTO settings VALUES (?, ?)", ("active_model", "svm"))
                        assign_images(db)
                        assign_missing_covers(db)
                draft.rename(TARGET)
    except (OSError, ValueError, sqlite3.Error) as error:
        raise SystemExit(f"Nạp dữ liệu thất bại: {error}") from error
    print(f"{TARGET}: thêm {len(places)} quán, {len(menu_items)} món, {inserted} đánh giá")
    if inserted < len(reviews):
        print(f"Bỏ qua {len(reviews) - inserted} đánh giá trùng nội dung, tên, sao, ngày và quán.")


if __name__ == "__main__":
    main()
