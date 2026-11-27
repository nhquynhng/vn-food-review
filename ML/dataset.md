# Đặc tả Dataset Huấn Luyện — Vietnamese Restaurant Review Sentiment

## 1. Nguồn dữ liệu gốc

- **Tên dataset:** `pqthinh232/vietnamese-restaurant-review-sentiment-dataset`
- **URL:** https://huggingface.co/datasets/pqthinh232/vietnamese-restaurant-review-sentiment-dataset
- **Tổng số mẫu:** 32.713 dòng

| Split | Số mẫu | Dung lượng |
|---|---:|---:|
| `train` | 26.170 | ~9,89 MB |
| `validation` | 3.271 | ~1,22 MB |
| `test` | 3.272 | ~1,24 MB |

## 2. Cấu trúc cột (Schema)

| Cột | Kiểu dữ liệu | Mô tả |
|---|---|---|
| `review_id` | `int64` | Mã định danh bình luận |
| `review` | `large_string` | Nội dung bình luận tiếng Việt |
| `label` | `int64` | Nhãn cảm xúc gốc (`0`, `1`, `2`) |

## 3. Định nghĩa nhãn theo bộ gốc

Xác minh từ `config.json` của mô hình chính thức cùng tác giả ([`pqthinh232/HCMUS-phobert-vietnamese-restaurant-sentiment-analysis`](https://huggingface.co/pqthinh232/HCMUS-phobert-vietnamese-restaurant-sentiment-analysis/raw/main/config.json)) và kiểm tra trực tiếp mẫu dữ liệu `train`:

| `label` gốc | Nhãn tiếng Anh (`id2label`) | Nhãn hệ thống (API/DB) | Mô tả & đặc điểm mẫu thực tế |
|---:|---|---|---|
| `0` | `Negative` | `negative` | Đánh giá tiêu cực, chê đồ ăn/phục vụ/giá, không hài lòng hoặc không quay lại. |
| `1` | `Positive` | `positive` | Đánh giá tích cực, khen ngon, hài lòng, phục vụ tốt, muốn quay lại. |
| `2` | `Neutral` | `neutral` | Đánh giá trung tính hoặc pha trộn khen–chê (ví dụ: *"phở khá ngon... giá cả hơi cao"*, *"uống cũng ổn... không đòi hỏi gì nhiều"*). |

### Phân bố mẫu quan sát (100 dòng đầu `train`)

- `0` (`Negative`): 13 mẫu
- `1` (`Positive`): 66 mẫu
- `2` (`Neutral`): 21 mẫu

> **Lưu ý:** Dữ liệu có sự mất cân bằng lớp (lớp `1` chiếm tỷ lệ lớn nhất), cần ưu tiên chỉ số **Macro F1** bên cạnh Accuracy khi chọn mô hình.

## 4. Quy tắc tiền xử lý & sử dụng

1. **Không rò rỉ dữ liệu:** Fit `TfidfVectorizer` và mọi transformer chỉ trên tập `train`; dùng `validation` để chọn siêu tham số; đánh giá trên `test` một lần cuối.
2. **Bảo toàn từ phủ định:** Không xóa stopwords chứa từ phủ định như `không`, `chẳng`, `chưa`, `ít`.
3. **Phạm vi dữ liệu:** Chỉ dùng dataset này để huấn luyện/đánh giá ML; không trộn với 120 review mô phỏng trong `data/demo/reviews.csv`.
