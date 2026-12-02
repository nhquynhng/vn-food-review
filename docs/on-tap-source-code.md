# Ôn nhanh source FoodInsight VN

| Câu hỏi | Trả lời ngắn |
| --- | --- |
| Khi bấm gửi đánh giá, code chạy qua đâu? | `ReviewForm.submitReview` kiểm tra dữ liệu → `DetailPage.addReview` gọi API → `main.create_review` dự đoán cảm xúc, lưu SQLite và trả thống kê mới của quán. |
| Mô hình lấy nhãn cảm xúc từ đâu? | `MLService.predict` chuẩn hóa chữ, gọi `predict_proba` và lấy nhãn có xác suất cao nhất. Nhãn `0` là tiêu cực, `1` là tích cực, `2` là trung lập. Số sao được lưu riêng. |
| Điểm yêu thích khác điểm sao thế nào? | `_compute_place_summary` lấy trung bình sao cho điểm sao. Điểm yêu thích tính từ nhãn cảm xúc, đánh giá trung lập tính nửa điểm và thêm 5 lượt trung lập giả định để làm mượt. Dưới 5 đánh giá thì hiện mức chưa đủ dữ liệu. |
| Đổi mô hình có tác dụng gì? | `ExperimentPage.applyModelAndReanalyze` gọi `main.switch_model`. Backend dự đoán lại các review đã lưu, cập nhật nhãn và lưu mô hình mới trong cùng giao dịch SQLite. |
| Trang gợi ý chọn quán như thế nào? | `rankRecommendations` lọc theo ngân sách, loại món và mục đích, rồi xếp theo sao, điểm yêu thích, điểm kết hợp hoặc trộn ngẫu nhiên. |
| Dashboard nhận diện chủ đề bình luận ra sao? | `ReviewInsights` dò từ khóa về món ăn, giá cả, phục vụ, không gian và vệ sinh. Nhãn cảm xúc từ backend áp dụng cho cả bình luận. |
| Backend đang chạy từ file nào? | `backend/app/main.py` đăng ký các route đang chạy và dùng `db.py` cùng `ml_service.py`. Các router tách riêng trong `backend/app/routers/` hiện chưa được đăng ký vào ứng dụng này. |

## Các file JSON cấu hình và dữ liệu

- `frontend/package.json` khai báo lệnh chạy, build và thư viện frontend.
- `frontend/package-lock.json` ghi chính xác các phiên bản cây phụ thuộc để cài đặt nhất quán.
- `frontend/tsconfig.json` đặt quy tắc kiểm tra TypeScript và phạm vi file được kiểm tra.
- `backend/app/models/labels.json` chứa các mã nhãn dạng chuỗi. Ánh xạ mã sang tên cảm xúc trong API đang chạy nằm ở `LABEL_TO_SENTIMENT` trong `backend/app/ml_service.py`.
