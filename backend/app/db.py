# Quản lý SQLite đang dùng và dữ liệu mẫu khi chưa có quán hoặc đánh giá.
from __future__ import annotations

import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent.parent / "data" / "foodinsight.db"

SEED_PLACES = [
    (
        1,
        "Hủ Tiếu Bờ Kè",
        "Ninh Kiều, Cần Thơ",
        "35.000đ – 75.000đ",
        "06:00 – 22:00",
        "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=900&q=85",
        45.0,
        79.0,
        10.0342,
        105.7876,
    ),
    (
        2,
        "Bánh Xèo Cô Út",
        "Cái Răng, Cần Thơ",
        "30.000đ – 90.000đ",
        "10:00 – 21:30",
        "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=85",
        53.0,
        84.0,
        10.0028,
        105.7478,
    ),
    (
        3,
        "Bún Bò Mệ Kéo",
        "Phú Hội, Huế",
        "35.000đ – 60.000đ",
        "06:30 – 20:30",
        "https://images.unsplash.com/photo-1576577445504-6af96477db52?auto=format&fit=crop&w=900&q=85",
        61.0,
        43.0,
        16.4637,
        107.5909,
    ),
    (
        4,
        "Cơm Tấm Sài Gòn Ơi",
        "Quận 3, TP.HCM",
        "40.000đ – 85.000đ",
        "07:00 – 22:00",
        "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85",
        59.0,
        72.0,
        10.7844,
        106.6845,
    ),
    (
        5,
        "Phở Phố Cổ",
        "Hoàn Kiếm, Hà Nội",
        "45.000đ – 80.000đ",
        "06:00 – 21:00",
        "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=900&q=85",
        48.0,
        17.0,
        21.0285,
        105.8542,
    ),
    (
        6,
        "Mì Quảng Ven Sông",
        "Hải Châu, Đà Nẵng",
        "30.000đ – 65.000đ",
        "07:00 – 20:30",
        "https://images.unsplash.com/photo-1576577445504-6af96477db52?auto=format&fit=crop&w=900&q=85",
        66.0,
        49.0,
        16.0678,
        108.2208,
    ),
]

SEED_REVIEWS = [
    # Place 1: Hủ Tiếu Bờ Kè (chủ yếu tích cực)
    (1, "MA", "Minh Anh", 5, "Món ăn đậm vị miền Tây, nước dùng ngọt thanh và phục vụ rất nhanh.", "2026-06-12"),
    (1, "NL", "Ngọc Lan", 5, "Phần ăn đầy đặn, rau tươi, tôm thịt rất chất lượng. Sẽ quay lại.", "2026-07-08"),
    (1, "PT", "Phương Thảo", 5, "Topping nhiều, giá hợp lý và nhân viên rất nhiệt tình.", "2026-08-02"),
    (1, "HN", "Hà Ngân", 4, "Vị trí dễ tìm, chỗ ngồi thoáng và món ăn vừa miệng.", "2026-09-15"),
    (1, "TT", "Thanh Tùng", 4, "Không gian ven sông dễ chịu, cuối tuần hơi đông một chút.", "2026-10-10"),
    (1, "KH", "Khánh Huy", 5, "Hủ tiếu dai ngon, nước lèo thơm mùi xương hầm tự nhiên.", "2026-11-05"),
    # Place 2: Bánh Xèo Cô Út (tích cực)
    (2, "TL", "Thảo Linh", 5, "Bánh xèo giòn rụm, nhân tôm thịt đầy ú ụ, rau sống rất tươi.", "2026-06-18"),
    (2, "MV", "Minh Vũ", 5, "Nước mắm pha cực ngon, cô chủ thân thiện và lên món nhanh.", "2026-07-22"),
    (2, "BA", "Bảo An", 4, "Bánh ngon nhưng buổi tối quán hơi nóng vì đông khách.", "2026-08-19"),
    (2, "QT", "Quốc Trung", 5, "Giá bình dân mà chất lượng vượt mong đợi, rất đáng thử.", "2026-09-25"),
    (2, "ND", "Ngọc Diệp", 4, "Vỏ bánh giòn lâu, ăn kèm củ hủ dừa rất bắt vị.", "2026-10-28"),
    (2, "HT", "Hoàng Tuấn", 3, "Bánh ổn, chỉ tiếc là chỗ để xe hơi chật vào giờ cao điểm.", "2026-11-12"),
    # Place 3: Bún Bò Mệ Kéo (tích cực + trung lập)
    (3, "PN", "Phương Nhi", 5, "Chuẩn vị Huế, mắm ruốc thơm nồng, giò heo mềm béo vừa phải.", "2026-06-05"),
    (3, "DK", "Đăng Khoa", 5, "Nước dùng đậm đà, chả cua ngon xuất sắc, ăn một tô là no căng.", "2026-07-14"),
    (3, "LT", "Lan Anh", 4, "Quán sạch sẽ, phục vụ nhanh nhẹn dù khách du lịch khá đông.", "2026-08-11"),
    (3, "HP", "Hoàng Phúc", 3, "Nước dùng ổn, quán sạch nhưng thời gian chờ món hơi lâu.", "2026-09-09"),
    (3, "TV", "Thành Vinh", 4, "Thịt bò thái lát vừa ăn, sa tế cay thơm rất kích thích.", "2026-10-17"),
    (3, "ML", "Mai Linh", 3, "Vị khá ngon nhưng tô hơi ít bún so với giá tiền.", "2026-11-03"),
    # Place 4: Cơm Tấm Sài Gòn Ơi (hỗn hợp/trung lập)
    (4, "KA", "Kỳ Anh", 4, "Sườn nướng thơm, ướp vừa vị nhưng cơm hơi khô một chút.", "2026-06-21"),
    (4, "MT", "Minh Trí", 3, "Đồ ăn tạm ổn, giá hơi cao so với mặt bằng chung quận 3.", "2026-07-30"),
    (4, "TH", "Thu Hà", 5, "Chả trứng béo thơm, bì giòn, nước mắm kẹo rất vừa miệng.", "2026-08-24"),
    (4, "QM", "Quốc Minh", 2, "Quán khá đông nên món lên chậm, sườn hôm nay hơi nguội.", "2026-09-18"),
    (4, "NB", "Ngọc Bích", 4, "Không gian máy lạnh mát mẻ, thích hợp ăn trưa văn phòng.", "2026-10-22"),
    (4, "GL", "Gia Lâm", 3, "Phần ăn vừa phải, không quá đặc sắc nhưng sạch sẽ.", "2026-11-10"),
    # Place 5: Phở Phố Cổ (trung lập + khen/chê)
    (5, "DA", "Đức Anh", 5, "Nước dùng trong veo, thơm mùi quế hồi, thịt bò tái mềm ngọt.", "2026-06-15"),
    (5, "VT", "Vân Trang", 3, "Phở ngon nhưng phục vụ hơi lạnh lùng, chỗ ngồi hơi san sát.", "2026-07-19"),
    (5, "HL", "Hải Long", 4, "Quẩy giòn, bánh phở mềm mượt, ăn sáng rất hợp.", "2026-08-27"),
    (5, "BT", "Bích Thủy", 2, "Giá cao mà lượng thịt ít, bàn ghế chưa được lau kỹ.", "2026-09-29"),
    (5, "TN", "Tuấn Nghĩa", 4, "Hương vị truyền thống dễ ăn, gần khu vực trung tâm tiện đi lại.", "2026-10-14"),
    (5, "PM", "Phúc Minh", 3, "Hương vị ổn định, không quá xuất sắc nhưng chấp nhận được.", "2026-11-08"),
    # Place 6: Mì Quảng Ven Sông (nhiều tiêu cực hơn)
    (6, "DT", "Đức Thịnh", 1, "Trải nghiệm chưa được như mong đợi, món nguội và phục vụ chậm.", "2026-06-28"),
    (6, "NH", "Nhật Hào", 2, "Nước nhân hơi mặn, bánh tráng nướng bị ỉu, không như kỳ vọng.", "2026-07-25"),
    (6, "TL2", "Thùy Linh", 3, "View sông thoáng nhưng đồ ăn bình thường, giá hơi cao.", "2026-08-30"),
    (6, "QD", "Quang Dũng", 2, "Đợi hơn 25 phút mới có món dù quán không quá đông.", "2026-09-20"),
    (6, "KN", "Kim Ngân", 4, "Mì quảng gà khá thơm, rau sống sạch và tươi.", "2026-10-05"),
    (6, "HV", "Hồng Vân", 1, "Thái độ nhân viên thiếu nhiệt tình, bàn bên cạnh dọn rất lâu.", "2026-11-15"),
]


# Mở kết nối SQLite, truy cập cột theo tên và bật kiểm tra khóa ngoại.
def get_conn() -> sqlite3.Connection:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


# Tạo bảng, bổ sung cột còn thiếu cho database cũ và nạp dữ liệu mẫu khi cần.
def init_db(ml_service) -> None:
    conn = get_conn()
    try:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS places (
                id INTEGER PRIMARY KEY,
                name TEXT NOT NULL,
                location TEXT NOT NULL,
                price TEXT NOT NULL,
                hours TEXT NOT NULL,
                image TEXT NOT NULL,
                x REAL NOT NULL,
                y REAL NOT NULL,
                latitude REAL NOT NULL DEFAULT 10.0342,
                longitude REAL NOT NULL DEFAULT 105.7876,
                address TEXT,
                description TEXT,
                phone TEXT,
                category TEXT,
                tags TEXT,
                amenities TEXT,
                is_demo INTEGER NOT NULL DEFAULT 1
            );

            CREATE TABLE IF NOT EXISTS reviews (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                place_id INTEGER NOT NULL REFERENCES places(id) ON DELETE CASCADE,
                initials TEXT NOT NULL,
                name TEXT NOT NULL,
                stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
                content TEXT NOT NULL,
                raw_label INTEGER NOT NULL,
                sentiment TEXT NOT NULL,
                model_key TEXT NOT NULL,
                created_at TEXT NOT NULL,
                is_demo INTEGER NOT NULL DEFAULT 1
            );

            CREATE INDEX IF NOT EXISTS idx_reviews_place ON reviews(place_id, created_at);
            CREATE INDEX IF NOT EXISTS idx_reviews_sentiment ON reviews(sentiment);

            CREATE TABLE IF NOT EXISTS menu_items (
                id INTEGER PRIMARY KEY,
                place_id INTEGER NOT NULL REFERENCES places(id) ON DELETE CASCADE,
                name TEXT NOT NULL,
                description TEXT,
                price_vnd INTEGER NOT NULL CHECK (price_vnd > 0),
                image TEXT,
                sort_order INTEGER NOT NULL,
                UNIQUE (place_id, sort_order)
            );

            """
        )

        # Giữ phần cập nhật schema cũ, cấu hình và dữ liệu mẫu trong một giao dịch ghi.
        conn.execute("BEGIN IMMEDIATE")
        config_tables = {
            row[0] for row in conn.execute(
                "SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('app_state', 'settings')"
            )
        }
        if "settings" not in config_tables and "app_state" in config_tables:
            conn.execute("ALTER TABLE app_state RENAME TO settings")
        conn.execute("CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL)")

        active = conn.execute("SELECT value FROM settings WHERE key = 'active_model'").fetchone()
        default_model = "svm" if "svm" in ml_service.models else next(iter(ml_service.models))
        if not active:
            conn.execute("INSERT INTO settings (key, value) VALUES ('active_model', ?)", (default_model,))
            active_model = default_model
        else:
            active_model = active["value"] if active["value"] in ml_service.models else default_model

        cols = {row[1] for row in conn.execute("PRAGMA table_info(places)").fetchall()}
        if "latitude" not in cols:
            conn.execute("ALTER TABLE places ADD COLUMN latitude REAL NOT NULL DEFAULT 10.0342")
            conn.executemany("UPDATE places SET latitude = ? WHERE id = ?", [(p[-2], p[0]) for p in SEED_PLACES])
        if "longitude" not in cols:
            conn.execute("ALTER TABLE places ADD COLUMN longitude REAL NOT NULL DEFAULT 105.7876")
            conn.executemany("UPDATE places SET longitude = ? WHERE id = ?", [(p[-1], p[0]) for p in SEED_PLACES])
        if "address" not in cols:
            conn.execute("ALTER TABLE places ADD COLUMN address TEXT")
        if "description" not in cols:
            conn.execute("ALTER TABLE places ADD COLUMN description TEXT")
        for field in ("phone", "category", "tags", "amenities"):
            if field not in cols:
                conn.execute(f"ALTER TABLE places ADD COLUMN {field} TEXT")
        if "image" not in {row[1] for row in conn.execute("PRAGMA table_info(menu_items)")}:
            conn.execute("ALTER TABLE menu_items ADD COLUMN image TEXT")

        place_count = conn.execute("SELECT COUNT(*) FROM places").fetchone()[0]
        if place_count == 0:
            conn.executemany(
                "INSERT INTO places (id, name, location, price, hours, image, x, y, latitude, longitude, is_demo) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)",
                SEED_PLACES,
            )

        # Gắn nhãn dữ liệu mẫu bằng mô hình đang dùng trước khi lưu lần đầu.
        review_count = conn.execute("SELECT COUNT(*) FROM reviews").fetchone()[0]
        if review_count == 0:
            texts = [r[4] for r in SEED_REVIEWS]
            preds = ml_service.predict(active_model, texts)
            rows = [
                (
                    place_id,
                    initials,
                    name,
                    stars,
                    content,
                    pred["label"],
                    pred["sentiment"],
                    active_model,
                    created_at,
                )
                for (place_id, initials, name, stars, content, created_at), pred in zip(SEED_REVIEWS, preds)
            ]
            conn.executemany(
                """
                INSERT INTO reviews
                (place_id, initials, name, stars, content, raw_label, sentiment, model_key, created_at, is_demo)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
                """,
                rows,
            )
        conn.commit()
    finally:
        conn.close()
