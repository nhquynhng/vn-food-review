CREATE TABLE places (
    id INTEGER PRIMARY KEY, name TEXT NOT NULL,
    location TEXT NOT NULL, address TEXT, description TEXT,
    phone TEXT, category TEXT, tags TEXT, amenities TEXT,
    latitude REAL NOT NULL, longitude REAL NOT NULL,
    price TEXT NOT NULL, hours TEXT NOT NULL, image TEXT NOT NULL,
    x REAL NOT NULL DEFAULT 0, y REAL NOT NULL DEFAULT 0,
    is_demo INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    place_id INTEGER NOT NULL REFERENCES places(id) ON DELETE CASCADE,
    initials TEXT NOT NULL, name TEXT NOT NULL,
    stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
    content TEXT NOT NULL, raw_label INTEGER NOT NULL,
    sentiment TEXT NOT NULL, model_key TEXT NOT NULL,
    created_at TEXT NOT NULL, is_demo INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX idx_reviews_place ON reviews(place_id, created_at);
CREATE INDEX idx_reviews_sentiment ON reviews(sentiment);
CREATE TABLE menu_items (
    id INTEGER PRIMARY KEY,
    place_id INTEGER NOT NULL REFERENCES places(id) ON DELETE CASCADE,
    name TEXT NOT NULL, description TEXT,
    price_vnd INTEGER NOT NULL CHECK (price_vnd > 0),
    image TEXT,
    sort_order INTEGER NOT NULL,
    UNIQUE (place_id, sort_order)
);
CREATE TABLE settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);
