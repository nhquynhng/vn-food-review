# Đọc cấu hình môi trường cho các module tách riêng của backend.
import os
from pathlib import Path


def _load_env_file(env_path: Path) -> None:
    """Nạp biến môi trường từ file .env nếu có mà không ghi đè biến đã đặt sẵn."""
    if not env_path.is_file():
        return
    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        if key:
            os.environ.setdefault(key, value)


BACKEND_DIR = Path(__file__).resolve().parents[1]
APP_DIR = Path(__file__).resolve().parent

_load_env_file(BACKEND_DIR / ".env")

MODEL_DIR = Path(os.getenv("MODEL_DIR", str(BACKEND_DIR.parent / "model")))
if not MODEL_DIR.is_absolute():
    MODEL_DIR = BACKEND_DIR / MODEL_DIR
MODEL_DIR = MODEL_DIR.resolve()
LABELS_PATH = Path(os.getenv("LABELS_PATH", str(APP_DIR / "models" / "labels.json"))).resolve()
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{(BACKEND_DIR / 'app.db').as_posix()}")
CORS_ORIGINS = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
    if origin.strip()
]
MODEL_CACHE_SIZE = int(os.getenv("MODEL_CACHE_SIZE", "4"))
