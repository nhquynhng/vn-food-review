# Cung cấp kết nối SQLite và bảng nhật ký dự đoán cho bộ module tách riêng.
from collections.abc import Generator
from contextlib import contextmanager
from pathlib import Path
import sqlite3

from app.config import DATABASE_URL


def resolve_sqlite_path(database_url: str = DATABASE_URL) -> str:
    """Chuyển đổi DATABASE_URL dạng sqlite:///... thành đường dẫn file hoặc :memory:."""
    if database_url == "sqlite:///:memory:":
        return ":memory:"
    prefix = "sqlite:///"
    if database_url.startswith(prefix):
        raw_path = database_url[len(prefix):]
        path = Path(raw_path)
        if not path.is_absolute():
            path = Path.cwd() / path
        path.parent.mkdir(parents=True, exist_ok=True)
        return str(path)
    raise ValueError(f"Hiện chỉ hỗ trợ DATABASE_URL dạng sqlite:///..., nhận được: {database_url}")


@contextmanager
def get_connection(database_url: str = DATABASE_URL) -> Generator[sqlite3.Connection, None, None]:
    """Tạo và tự động đóng kết nối SQLite."""
    target = resolve_sqlite_path(database_url)
    conn = sqlite3.connect(target, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db(database_url: str = DATABASE_URL) -> None:
    """Khởi tạo bảng cơ bản khi cần lưu lịch sử dự đoán."""
    with get_connection(database_url) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS prediction_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                model_id TEXT NOT NULL,
                review_text TEXT NOT NULL,
                predicted_label INTEGER NOT NULL,
                confidence REAL,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
