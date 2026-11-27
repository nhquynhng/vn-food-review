# Thư mục `app/models/`

Thư mục lưu model và metadata phục vụ website:

- `labels.json`: bảng ánh xạ nhãn (`0, 1, 2`).
- `knn/`, `ann/`: khung thư mục dành cho các checkpoint KNN / ANN được đưa vào sử dụng cho website (khi có thêm loại model mới thì bổ sung thư mục cùng cấp).
- `model.keras`, `tokenizer.pkl`: vị trí đặt artifact nếu sau này triển khai mô hình Keras.

Model thực tế nằm trong thư mục `model/` ở gốc project. `MODEL_DIR=../model` trong `backend/.env` trỏ tới vị trí đó. Các thư mục `knn/` và `ann/` trong `app/models/` chỉ là khung cũ; không lưu thêm bản sao checkpoint tại đây.
