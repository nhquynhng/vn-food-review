FOODINSIGHT VN — GÓI HỖ TRỢ BỔ SUNG ẢNH (CHƯA HOÀN CHỈNH)

Danh sách gốc: 578 tên món, 2.793 dòng thực đơn cần bổ sung/gán riêng.
Môi trường ChatGPT không tải được file ảnh từ Internet. Gói này KHÔNG chứa 578 ảnh mới.

- anh_ung_vien/food/: 7 ảnh tái sử dụng từ images.zip, trong 6 folder theo danh sách. Đây là ảnh ứng viên, cần kiểm tra món cụ thể (đặc biệt các biến thể bún bò/cơm chiên). Không tự chép toàn bộ vào frontend.
- anh_tan_dung.csv: đường dẫn ảnh gốc và ảnh ứng viên.
- nguon_anh_web.csv: 10 nguồn web đã tìm thấy; quyền sử dụng ảnh chưa xác minh. Không tự động tải các ảnh này.
- danh_sach_578_mon.csv: đủ 578 món, đúng folder, số dòng bị thiếu, đường dẫn tìm Wikimedia Commons. Không tạo ảnh giả hoặc ảnh thay thế sai món.
- tai_anh_ung_vien.py: công cụ tùy chọn tìm/tải ảnh ứng viên từ Wikimedia Commons (giấy phép CC BY, CC BY-SA, CC0, public domain); không đảm bảo kết quả đúng món hoặc đủ ảnh cho tất cả món. Chạy trên máy có Internet.

Cách chạy PowerShell tại thư mục giải nén:
    py -m pip install Pillow
    py tai_anh_ung_vien.py --limit 40 --per-dish 2
Hoặc tìm toàn bộ danh sách:
    py tai_anh_ung_vien.py --limit 0 --per-dish 2

Ảnh tải về nằm trong anh_ung_vien_commons/food/<folder>/. Nguồn, tác giả và giấy phép được lưu trong nguon_anh_commons.csv. Kiểm tra trực quan, điều khoản và ghi công trước khi sử dụng. Chỉ chép ảnh đã duyệt vào frontend/public/images/food/<folder>/, sau đó chạy script gán ảnh hiện có của dự án từ thư mục gốc:
    .\backend\.venv\Scripts\python.exe -X utf8 .\data\gan_anh.py
Không đảm bảo gan_anh.py nhận tất cả folder mới vì chưa kiểm tra mã nguồn script.
