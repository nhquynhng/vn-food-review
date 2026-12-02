FOODINSIGHT VN - BẢN SỬA TẢI ẢNH V3

1. Giải nén vào data/FoodInsight_image_v3 (không xóa kho ảnh cũ).
2. Mở PowerShell ở thư mục mới, cài Pillow nếu chưa có: python -m pip install Pillow
3. Chọn kho ảnh đã tải lần đầu (đổi đường dẫn nếu bạn đã di chuyển):
   $food = "..\FoodInsight_anh_bo_sung_chua_day_du\anh_ung_vien_commons\food"
   Test-Path $food
   python tai_anh_ung_vien.py --output "$food" --scan-only --per-dish 2
4. Nếu kết quả Test-Path là False hoặc báo 0 món đủ dù đã có ảnh, tìm đúng kho ảnh cũ trước khi tải.
5. Thử Openverse (Flickr/StockSnap, không tìm Wikimedia trong chế độ này):
   python tai_anh_ung_vien.py --output "$food" --source openverse --limit 5 --per-dish 2 --delay 6
6. Sau khi kiểm tra ảnh ứng viên đúng món, tăng lên --limit 30. Hoặc dùng --limit 0 để xử lý danh sách còn thiếu; giới hạn của dịch vụ vẫn áp dụng. Có thể dùng --per-dish 1 nếu chỉ cần một ảnh mỗi món.
7. Nếu muốn dùng Wikimedia đã sửa tên miền thumbnail:
   python tai_anh_ung_vien.py --output "$food" --source commons --limit 5 --per-dish 2 --delay 6
8. HTTP 429/API busy: script lưu cooldown và dừng. Không xóa cooldown để vượt giới hạn; chờ theo thông báo rồi chạy lại.
9. bao_cao_anh.csv báo số ảnh hợp lệ kỹ thuật, ảnh thiếu. Tham khảo nguồn và giấy phép trong nguon_anh_openverse.csv / nguon_anh_commons.csv. Giữ nguyên log nguồn cũ. Tất cả ảnh mới là ứng viên, cần duyệt đúng món và giấy phép tại nguồn; ghi công tác giả, ghi thay đổi WebP/resize và tuân thủ CC BY-SA nếu có. Không tự động import database.
10. Có thể dùng --quarantine-invalid để chuyển ảnh hỏng/trùng sang anh_loi_backup, không xóa. Không bật mặc định.
11. Danh sách 578 món có link Openverse để tìm thủ công nếu không có kết quả. Một số món Việt đặc thù có thể không có ảnh phù hợp. Openverse cũng có giới hạn truy cập.

Kiểm thử offline: python test_tai_anh.py. Không kiểm thử API thật vì môi trường tạo file không có DNS Internet.
