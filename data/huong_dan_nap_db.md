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

## 7. Bổ sung dữ liệu vào database hiện có

Mở `backend/data/foodinsight.db` bằng DB Browser for SQLite. Vào **Execute SQL**, chạy đoạn cần dùng rồi bấm **Write Changes** để lưu. Tải lại web để thấy dữ liệu mới.

### Thêm quán mới và thực đơn

Thay thông tin mẫu bên dưới bằng thông tin quán của bạn. Lệnh tạo quán sẽ trả về ID mới.

```sql
INSERT INTO places (
    name, location, address, description, latitude, longitude, price, hours, image
)
VALUES (
    'Phở Bếp Sớm', 'Cần Thơ', 'Địa chỉ minh họa', 'Quán chuyên phở bò.',
    10.0342, 105.7876, '40.000đ – 75.000đ', '06:00 – 21:00', '/favicon.png'
)
RETURNING id;
```

Thay cả hai số `81` bằng ID vừa nhận được rồi chạy lệnh thêm món.

```sql
INSERT INTO menu_items (place_id, name, description, price_vnd, sort_order)
VALUES
    (81, 'Phở bò tái', 'Phở bò với hành và rau thơm', 50000, 1),
    (81, 'Phở bò chín', 'Phở bò nạm chín', 55000, 2);
```

Dùng câu sau để xem các ID quán mới nhất. Khi thêm món vào quán có sẵn, dùng ID quán đó làm `place_id` và chọn `sort_order` chưa dùng trong quán.

```sql
SELECT id, name, location FROM places ORDER BY id DESC LIMIT 5;
```

### Thêm đánh giá và ảnh

- Mở trang chi tiết của quán, nhập tên hiển thị, số sao và nội dung trong phần **Viết đánh giá**. Backend sẽ lưu review và tự điền nhãn cảm xúc bằng model đang dùng.
- Đặt ảnh trong `frontend/public/images/`. Trong database, điền đường dẫn bắt đầu bằng `/images/` vào `places.image` cho ảnh bìa hoặc `menu_items.image` cho ảnh món. Có thể chạy bước 6 để gán ảnh theo nhóm món cho các ô còn trống.

### Giữ dữ liệu mới khi tạo lại database

Các thay đổi trên được lưu vào file `.db`. Nếu muốn dữ liệu quán, món và đánh giá mẫu có trong lần nạp mới sau này, cập nhật các dòng tương ứng trong `data/places.csv`, `data/menu_items.csv` và `data/reviews.csv`. Lấy đúng `places.id` làm `place_id` ở hai CSV còn lại. File `foodinsight.db` nằm trong `.gitignore`, nên cần commit CSV nếu muốn chia sẻ dữ liệu mẫu qua Git.

## 8. Nạp bổ sung từ CSV

Tạo một thư mục riêng, ví dụ `data/bo_sung/`. Chỉ đặt CSV chứa các dòng muốn thêm vào thư mục này. Có thể đưa một, hai hoặc cả ba file. Dùng UTF-8 và giữ nguyên header như CSV trong `data/`.

| File | Header | Cách điền |
|---|---|---|
| `places.csv` | `id,name,location,address,description,latitude,longitude,price,hours,image` | Dùng ID mới. Nếu chưa có ảnh, điền `/favicon.png`. |
| `menu_items.csv` | `place_id,name,description,price_vnd,sort_order` | Dùng ID quán có sẵn hoặc quán trong cùng lô. Chọn thứ tự món chưa dùng trong quán. Giá là số nguyên VND. |
| `reviews.csv` | `place_id,name,stars,content,created_at` | Dùng ID quán, sao từ 1 đến 5 và ngày `YYYY-MM-DD`. Script dùng model đang chọn trong `settings` để phân loại. |

Từ thư mục gốc project, chạy lệnh nạp thêm vào `backend/data/foodinsight.db`:

```powershell
.\backend\.venv\Scripts\python.exe -X utf8 .\data\nap_db.py --bo-sung .\data\bo_sung
```

Script nạp quán trước, rồi tới món và đánh giá trong cùng một giao dịch. Nếu trùng ID quán, trùng thứ tự món trong quán hoặc dùng `place_id` không hợp lệ, toàn bộ lô sẽ bị hủy. Các đánh giá trùng quán, tên, sao, nội dung và ngày sẽ được bỏ qua. Sau khi nạp xong, tải lại web để xem dữ liệu mới. Nếu muốn tự gán ảnh cho dòng mới, chạy thêm lệnh ở bước 6.

## 9. Thông tin liên hệ và tiện ích của quán

Bảng `places` có thêm bốn cột `TEXT`, cho phép để trống. Backend tự thêm cột khi khởi động với database cũ.

| Cột | Ví dụ |
|---|---|
| `phone` | `09xx xxx xxx` |
| `category` | `Quán cà phê` |
| `tags` | `Học bài;Hẹn hò;Thư giãn` |
| `amenities` | `Wi-Fi;Máy lạnh;Chỗ đậu xe` |

Điền các mục trong `tags` và `amenities` cách nhau bằng dấu `;`. Giao diện hiển thị các mục thành danh sách ngăn bằng dấu phẩy.

CSV quán mới có thể thêm bốn cột vào cuối header. CSV cũ vẫn nạp được.

```csv
id,name,location,address,description,latitude,longitude,price,hours,image,phone,category,tags,amenities
81,Cà Phê Minh Họa,Cần Thơ,Địa chỉ minh họa,Quán demo,10.0342,105.7876,25000–60000,07:00–22:00,/favicon.png,09xx xxx xxx,Quán cà phê,Học bài;Thư giãn,Wi-Fi;Máy lạnh
```

Với quán đã có trong database, mở **Execute SQL** trong DB Browser, thay `81` bằng ID quán cần sửa, chạy rồi bấm **Write Changes**.

```sql
UPDATE places
SET phone = '09xx xxx xxx',
    category = 'Quán cà phê',
    tags = 'Học bài;Hẹn hò;Thư giãn',
    amenities = 'Wi-Fi;Máy lạnh;Chỗ đậu xe'
WHERE id = 81;
```

Để giữ các thông tin này khi tạo lại database, thêm chúng vào các dòng tương ứng trong `data/places.csv`. Chế độ `--bo-sung` dùng để thêm quán có ID mới.

### Nạp file places_info.csv cho quán đã có

File có header `id,phone,category,tags,amenities`. Chạy từ thư mục gốc project:

```powershell
.\backend\.venv\Scripts\python.exe -X utf8 .\data\nap_db.py --cap-nhat-thong-tin .\data\bo_sung\places_info.csv
```

Lệnh cập nhật bốn trường theo ID. Ô trống sẽ ghi thành chuỗi rỗng. `tags` và `amenities` chấp nhận mảng JSON chuỗi theo từ điển dữ liệu hoặc chuỗi ngăn bằng dấu `;`. Mã trong JSON được giữ nguyên. Nếu có ID trùng, ID chưa tồn tại hoặc JSON không hợp lệ, toàn bộ lượt cập nhật được hủy. Tải lại web sau khi nạp.
