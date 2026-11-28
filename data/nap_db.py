import csv
import sqlite3
import sys
import tempfile
from contextlib import closing
from pathlib import Path

from gan_anh import assign_images

data_dir = Path(__file__).resolve().parent
project_dir = data_dir.parent
sys.path.insert(0, str(project_dir / "backend"))
from app.ml_service import MLService

def read_csv(name):
    with (data_dir / name).open(encoding="utf-8-sig", newline="") as file:
        return list(csv.DictReader(file))

target = project_dir / "backend" / "data" / "foodinsight.db"
if target.exists():
    raise SystemExit(f"Database already exists: {target}")
target.parent.mkdir(parents=True, exist_ok=True)
model_key = "svm"
places = read_csv("places.csv")
reviews = read_csv("reviews.csv")
menu_items = read_csv("menu_items.csv")
predictions = MLService().predict(model_key, [row["content"] for row in reviews])

with tempfile.TemporaryDirectory(dir=target.parent) as folder:
    draft = Path(folder) / target.name
    with closing(sqlite3.connect(draft)) as db:
        db.execute("PRAGMA foreign_keys = ON")
        db.executescript((data_dir / "schema.sql").read_text(encoding="utf-8"))
        with db:
            db.executemany("""
                INSERT INTO places (id, name, location, address, description,
                    latitude, longitude, price, hours, image)
                VALUES (:id, :name, :location, :address, :description,
                    :latitude, :longitude, :price, :hours, :image)
            """, places)
            db.executemany("""
                INSERT INTO menu_items (place_id, name, description, price_vnd, sort_order)
                VALUES (:place_id, :name, :description, :price_vnd, :sort_order)
            """, menu_items)
            db.executemany("""
                INSERT INTO reviews (place_id, initials, name, stars, content,
                    raw_label, sentiment, model_key, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, [
                (row["place_id"], "".join(part[0] for part in row["name"].split()[-2:]).upper(),
                 row["name"], row["stars"], row["content"],
                 pred["label"], pred["sentiment"], model_key, row["created_at"])
                for row, pred in zip(reviews, predictions, strict=True)
            ])
            db.execute("INSERT INTO settings (key, value) VALUES (?, ?)", ("active_model", model_key))
            assign_images(db)
    draft.rename(target)

print(target.resolve())
