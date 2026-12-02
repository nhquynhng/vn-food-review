# Chuẩn hóa review cho dịch vụ dự đoán tách riêng.
import re
import unicodedata

_WHITESPACE_RE = re.compile(r"\s+")


def normalize_text(text: str) -> str:
    """Chuẩn hóa Unicode NFC và gom khoảng trắng thừa mà không làm thay đổi từ vựng tiếng Việt."""
    normalized = unicodedata.normalize("NFC", text)
    return _WHITESPACE_RE.sub(" ", normalized).strip()


def preprocess_texts(texts: list[str]) -> list[str]:
    """Làm sạch danh sách review đầu vào trước khi đưa vào mô hình dự đoán."""
    cleaned: list[str] = []
    for text in texts:
        normalized = normalize_text(text)
        if not normalized:
            raise ValueError("Review không được rỗng sau khi chuẩn hóa.")
        cleaned.append(normalized)
    return cleaned
