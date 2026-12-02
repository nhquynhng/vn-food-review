import csv
import re
import sqlite3
import unicodedata
from contextlib import closing
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "frontend" / "public"
FOOD = PUBLIC / "images" / "food"
COVER_CATALOG = Path(__file__).with_name("anh_bia_quan.csv")
IMAGE_TYPES = {".jpg", ".jpeg", ".png", ".webp", ".avif"}

# Map names to the photo subject. Missing variants stay blank.
ALIASES = {
    "banh_hue": ("banh beo", "banh bot loc", "banh loc"),
    "banh_ngot": ("banh cheesecake", "cheesecake", "banh tiramisu", "tiramisu", "banh pho mai"),
    "bun_bo": ("bun bo hue",),
    "ca_phe": ("bac xiu", "ca phe sua", "ca phe den"),
    "com_chien": ("com rang",),
    "com_nha": ("ca kho to", "canh chua"),
    "do_an_vat": ("khoai tay chien",),
    "hai_san": ("tom nuong", "tom hap", "hau nuong", "muc nuong", "ca chien"),
    "luon": ("sup luon", "chao luon", "mien luon"),
    "mon_au": ("risotto",),
    "mon_chay": ("dau hu chien", "cha gio chay"),
    "mon_han": ("kimbap",),
    "mon_thai": ("pad thai",),
    "nuoc_ep": ("nuoc ep cam",),
    "oc": ("oc mong tay", "oc xao rau muong"),
    "tra_trai_cay": ("tra chanh", "tra dao", "tra vai", "tra tac"),
    "xoi": ("xoi xeo",),
}
PLACE_GROUPS = {
    "banh hue": "banh_hue",
    "ca phe": "ca_phe",
    "an vat": "do_an_vat",
    "bep han": "mon_han",
    "bep thai": "mon_thai",
    "bep chay": "mon_chay",
    "buffet lau": "lau",
    "com nha": "com_nha",
    "luon": "luon",
    "oc": "oc",
}
DRINKS = {"ca_phe", "nuoc_ep", "sinh_to", "tra_sua", "tra_trai_cay"}
NO_SUBSTITUTE = ("banh mi que", "pho kho", "pho ga", "pho chay", "lau mam")


def normalize(name):
    plain = unicodedata.normalize("NFD", name.lower().replace("đ", "d"))
    return " ".join(re.sub(r"[^a-z0-9 ]", " ", "".join(
        ch for ch in plain if not unicodedata.combining(ch)
    )).split())


def match_group(name, prefixes):
    return next((group for prefix, group in prefixes if name == prefix or name.startswith(prefix + " ")), None)


def assign_reviewed_images(db):
    for name in ("FoodInsight_anh_bo_sung_chua_day_du", "FoodInsight_tai_anh_da_nguon_v3"):
        collection = ROOT / "data" / name
        catalog = collection / "anh_da_duyet.csv"
        dishes = collection / "danh_sach_578_mon.csv"
        if not catalog.is_file() or not dishes.is_file():
            continue
        photos = {}
        with catalog.open(encoding="utf-8-sig", newline="") as file:
            for row in csv.DictReader(file):
                if row["status"] == "da_duyet" and (PUBLIC / row["file"].lstrip("/")).is_file():
                    photos.setdefault(row["folder"], []).append(row["file"])
        with dishes.open(encoding="utf-8-sig", newline="") as file:
            by_name = {
                normalize(row["ten_mon"]): photos[row["folder"]]
                for row in csv.DictReader(file) if row["folder"] in photos
            }
        updates = [
            (images[item_id % len(images)], item_id)
            for item_id, name in db.execute("SELECT id, name FROM menu_items")
            if (images := by_name.get(normalize(name)))
        ]
        db.executemany("UPDATE menu_items SET image = ? WHERE id = ?", updates)


def assign_images(db):
    albums = {
        folder.name: [
            "/" + path.relative_to(PUBLIC).as_posix()
            for path in sorted(folder.rglob("*"))
            if path.is_file() and path.suffix.lower() in IMAGE_TYPES
        ]
        for folder in sorted(FOOD.iterdir()) if folder.is_dir()
    }
    specific_groups = albums.keys() - ALIASES.keys()
    menu_prefixes = [(group.replace("_", " "), group) for group in specific_groups]
    menu_prefixes.extend((name, group) for group, names in ALIASES.items() for name in names)
    menu_prefixes.extend((name, None) for name in NO_SUBSTITUTE)
    menu_prefixes.sort(key=lambda pair: (-len(pair[0]), pair[0]))
    place_prefixes = sorted(
        {*PLACE_GROUPS.items(), *((group.replace("_", " "), group) for group in albums)},
        key=lambda pair: (-len(pair[0]), pair[0]),
    )

    if "image" not in {row[1] for row in db.execute("PRAGMA table_info(menu_items)")}:
        db.execute("ALTER TABLE menu_items ADD COLUMN image TEXT")

    assign_reviewed_images(db)
    db.executemany(
        "UPDATE menu_items SET image = ? WHERE id = ? AND (image IS NULL OR image = '')",
        [
            (photos[item_id % len(photos)], item_id)
            for item_id, name in db.execute("SELECT id, name FROM menu_items")
            if (photos := albums.get(match_group(normalize(name), menu_prefixes)))
        ],
    )
    first_dish = {}
    for place_id, image in db.execute(
        "SELECT place_id, image FROM menu_items WHERE image LIKE '/images/food/%' ORDER BY sort_order, id"
    ):
        if image.split("/")[3] not in DRINKS:
            first_dish.setdefault(place_id, image)

    preferred_covers = {}
    if COVER_CATALOG.is_file():
        with COVER_CATALOG.open(encoding="utf-8-sig", newline="") as catalog:
            preferred_covers = {
                row["name"]: row["image"] for row in csv.DictReader(catalog)
                if (PUBLIC / row["image"].lstrip("/")).is_file()
            }

    covers = []
    for place_id, name in db.execute("SELECT id, name FROM places WHERE image IN ('', '/favicon.png')"):
        photos = albums.get(match_group(normalize(name), place_prefixes))
        cover = preferred_covers.get(name)
        if not cover:
            cover = photos[place_id % len(photos)] if photos else first_dish.get(place_id)
        if cover:
            covers.append((cover, place_id))
    db.executemany("UPDATE places SET image = ? WHERE id = ?", covers)


def assign_missing_covers(db):
    albums = {
        folder.name: sorted(path for path in folder.iterdir() if path.suffix.lower() in IMAGE_TYPES)
        for folder in FOOD.iterdir() if folder.is_dir()
    }
    prefixes = sorted(
        [(group.replace("_", " "), group) for group, files in albums.items() if files]
        + [(alias, group) for group, names in ALIASES.items() for alias in names],
        key=lambda pair: (-len(pair[0]), pair[0]),
    )
    first_image = {}
    for place_id, image in db.execute(
        "SELECT place_id, image FROM menu_items WHERE image LIKE '/images/%' ORDER BY sort_order, id"
    ):
        if (PUBLIC / image.lstrip("/")).is_file():
            first_image.setdefault(place_id, image)
    updates = []
    for place_id, in db.execute(
        "SELECT id FROM places WHERE image IS NULL OR image IN ('', '/favicon.png')"
    ):
        image = first_image.get(place_id)
        if not image:
            for name, in db.execute("SELECT name FROM menu_items WHERE place_id = ? ORDER BY sort_order, id", (place_id,)):
                photos = albums.get(match_group(normalize(name), prefixes))
                if photos:
                    image = "/" + photos[place_id % len(photos)].relative_to(PUBLIC).as_posix()
                    break
        if image:
            group = image.split("/")[3]
            covers = sorted((PUBLIC / "images" / "food-covers").glob(f"{group}_*.webp"))
            if covers:
                image = "/" + covers[place_id % len(covers)].relative_to(PUBLIC).as_posix()
            updates.append((image, place_id))
    db.executemany("UPDATE places SET image = ? WHERE id = ?", updates)
    return len(updates)


if __name__ == "__main__":
    target = ROOT / "backend" / "data" / "foodinsight.db"
    if not target.is_file():
        raise SystemExit(f"Database not found: {target}")
    with closing(sqlite3.connect(target)) as db, db:
        db.execute("BEGIN IMMEDIATE")
        assign_images(db)
        assign_missing_covers(db)
        places = db.execute("SELECT COUNT(*) FROM places WHERE image LIKE '/images/food/%'").fetchone()[0]
        items = db.execute("SELECT COUNT(*) FROM menu_items WHERE image LIKE '/images/food/%'").fetchone()[0]
        print(f"Ảnh quán: {places}, ảnh món: {items}")
