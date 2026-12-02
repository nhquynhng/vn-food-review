FOODINSIGHT VN — BẢN VÁ TẢI ẢNH V2

1. Giải nén ZIP vào đúng thư mục FoodInsight_anh_bo_sung_chua_day_du đang sử dụng.
   Chấp nhận thay thế tai_anh_ung_vien.py và danh_sach_578_mon.csv.
   Không xóa thư mục anh_ung_vien_commons, các ảnh đã tải hoặc nguon_anh_commons.csv cũ.
   Không chạy hai bản script cùng lúc.

2. PowerShell tại thư mục đó:
   python -m pip install Pillow
   python tai_anh_ung_vien.py --scan-only --per-dish 2

3. Tải bổ sung (chỉ xử lý món còn thiếu, 30 món tối đa mỗi lượt):
   python tai_anh_ung_vien.py --limit 30 --per-dish 2 --delay 5 --quarantine-invalid
   Có thể thêm --contact "email thật của bạn" để nhận diện ứng dụng với Wikimedia.
   Nếu chỉ cần 1 ảnh/món: đổi --per-dish 2 thành --per-dish 1.
   --limit 0 xử lý tất cả món còn thiếu; vẫn tự dừng nếu bị giới hạn.

4. Khi HTTP 429 hoặc 503: script dừng toàn bộ lượt, lưu thời điểm có thể chạy tiếp
   theo Retry-After (tối thiểu 120 giây). Chạy lại cùng lệnh sau thời gian nghỉ.
   Nếu tiếp tục bị giới hạn, chờ lâu hơn, tăng --delay 10 hoặc giảm --limit 10.
   Không xóa cooldown_commons.json để né giới hạn.
   Nếu hết kết quả tìm kiếm, script ghi nhận và tiếp tục món khác.

5. File kết quả:
   anh_ung_vien_commons/food/<folder>/commons_<id>.webp: ảnh ứng viên.
   anh_loi_backup/: bản sao lưu dạng di chuyển của ảnh lỗi, ảnh quá nhỏ hoặc ảnh trùng
     (chỉ khi dùng --quarantine-invalid; không xóa ảnh).
   bao_cao_anh.csv: kiểm kê thực tế tất cả 578 món, số ảnh hợp lệ/thiếu.
   nguon_anh_commons.csv: nguồn, tác giả, giấy phép; giữ lại khi sử dụng ảnh.
   tien_do_anh.json: ưu tiên món chưa thử hoặc ít được thử gần đây khi chạy lại.
   danh_sach_thieu_theo_log.csv: 379 món thiếu theo log cũ (không phải kiểm kê trực tiếp).

6. Ảnh ứng viên được kiểm tra khả năng giải mã và kích thước tối thiểu 300px,
   lưu WebP bằng tệp tạm trước khi ghi chính thức. Ảnh gần giống nhau có thể vẫn lọt
   qua kiểm tra; cần tự duyệt đúng món và giấy phép. Không tự gán ảnh vào database.
   Một số món đặc sản có thể không có ảnh trên Commons. Không bảo đảm đủ 578 món.
   Sau khi duyệt, chuyển ảnh phù hợp vào frontend/public/images/food/ và chạy gan_anh.py.

Tham khảo: https://www.mediawiki.org/wiki/Wikimedia_APIs/Rate_limits
https://www.mediawiki.org/wiki/Common_thumbnail_sizes
