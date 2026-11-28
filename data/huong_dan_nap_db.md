# Nạp dữ liệu vào SQLite

- CSV đầu vào nằm trong `D:\a-student\vn-food-review\data\`.
- Thư mục chứa database là `D:\a-student\vn-food-review\backend\data\`. File database là `D:\a-student\vn-food-review\backend\data\foodinsight.db`.

## 1. Vào thư mục project

```powershell
cd D:\a-student\vn-food-review
```

## 2. Tạo 4 bảng và nạp 3 file CSV

Sửa cấu trúc bảng trong `data/schema.sql`. Script `data/nap_db.py` chạy file SQL này rồi nạp CSV. Nếu đổi tên bảng hoặc cột trong schema, sửa câu `INSERT` tương ứng trong script.

Để thử schema khác, đổi tên file database cũ để giữ bản sao rồi chạy lại lệnh. Với database đã có dữ liệu cần giữ, dùng lệnh chuyển đổi riêng như `ALTER TABLE`.

Dừng backend trước khi nạp. Lệnh dưới đây tạo database mới, từ chối ghi đè nếu file đã tồn tại, và dùng model `svm` để phân loại review. Chạy lệnh với môi trường Python của backend đã cài dependency.

```powershell
.\backend\.venv\Scripts\python.exe -X utf8 .\data\nap_db.py
```

Sau khi nạp, khởi động backend để web đọc dữ liệu mới. API chi tiết quán lấy địa chỉ, mô tả và thực đơn từ database.

## 3. Kiểm tra dữ liệu đã nạp

Lệnh này mở database ở chế độ chỉ đọc và in số dòng của từng bảng.

```powershell
.\backend\.venv\Scripts\python.exe -c "import sqlite3; db=sqlite3.connect('file:backend/data/foodinsight.db?mode=ro', uri=True); print({t: db.execute('SELECT COUNT(*) FROM ' + t).fetchone()[0] for t in ('places', 'reviews', 'menu_items', 'settings')}); print(db.execute('SELECT key, value FROM settings').fetchall())"
```

## 4. Chọn model

Model nằm trong `D:\a-student\vn-food-review\model\`. Bảng `settings` chỉ lưu một dòng, ví dụ `active_model → svm`. Các giá trị hiện có là `svm`, `dt`, `ann`, `knn`. Muốn chọn model khác khi tạo database mới, sửa `model_key = "svm"` trong `data/nap_db.py` để cả cấu hình và nhãn review cùng dùng model đó.

Khi backend đang chạy, lệnh sau chọn `knn` và phân loại lại các review đã có.

```powershell
Invoke-RestMethod -Method Post -Uri 'http://127.0.0.1:8000/api/v1/models/switch' -ContentType 'application/json' -Body '{"model_id":"knn"}'
```

## 5. Các lệnh SQL thường dùng

Mở `foodinsight.db` trong DB Browser for SQLite, vào **Execute SQL** và chạy từng ví dụ riêng. Ví dụ xóa bảng hoặc xóa dữ liệu sẽ thay đổi database, nên thử trên bản sao trước.

### Xóa một bảng

Xóa bảng thực đơn cùng toàn bộ món trong đó.

```sql
DROP TABLE IF EXISTS menu_items;
```

### Xóa tất cả bảng nghiệp vụ

Xóa bảng con trước bảng quán. SQLite tự quản lý bảng nội bộ `sqlite_sequence`.

```sql
PRAGMA foreign_keys = ON;
BEGIN;
DROP TABLE IF EXISTS menu_items;
DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS places;
DROP TABLE IF EXISTS settings;
COMMIT;
```

### Thêm dữ liệu

Thêm một món vào quán có ID `1`. Chọn `sort_order` chưa dùng trong quán đó.

```sql
PRAGMA foreign_keys = ON;
INSERT INTO menu_items (place_id, name, description, price_vnd, sort_order)
VALUES (1, 'Trà tắc', 'Trà tắc pha theo ly', 20000, 7);
```

### Xóa dữ liệu

Xóa món ở vị trí `7` của quán `1`. Bảng thực đơn vẫn còn.

```sql
DELETE FROM menu_items
WHERE place_id = 1 AND sort_order = 7;
```

### Thay thế dữ liệu

Đổi tên và giá của món ở vị trí `1` của quán `1`, giữ nguyên ID của món.

```sql
UPDATE menu_items
SET name = 'Phở bò tái đặc biệt', price_vnd = 65000
WHERE place_id = 1 AND sort_order = 1;
```

Muốn thay cả bộ dữ liệu từ CSV, đổi tên file `foodinsight.db` cũ rồi chạy lại lệnh ở bước 2 để tạo database mới.

## 6. Gán ảnh từ thư mục món

Lệnh này gán ảnh từ `frontend/public/images/food/` cho các quán và món còn thiếu ảnh. Chạy ở thư mục gốc project sau khi bổ sung ảnh mới.

```powershell
.\backend\.venv\Scripts\python.exe -X utf8 .\data\gan_anh.py
```

Ảnh minh họa được chọn theo tên món hoặc nhóm món. Thông tin tác giả và giấy phép của ảnh từ Wikimedia Commons nằm trong `data/nguon_anh_commons.csv`.
