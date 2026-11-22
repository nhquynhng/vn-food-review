# Bản đồ ẩm thực — Frontend

React 19 + TypeScript + Vite + Tailwind CSS 4, triển khai từ bản xuất Figma Make **Khám phá Ẩm thực Việt**.

## Chạy dự án

Cần Node.js **22.18 trở lên** (khuyên dùng Node.js 24).

```powershell
cd D:\a-student\vn-food-review\frontend
npm install
npm run dev
```

Mở địa chỉ Vite in trong terminal, mặc định `http://localhost:5173`.

```powershell
npm test          # Kiểm tra tìm kiếm tiếng Việt, lọc, sắp xếp, xác thực đánh giá
npm run build    # Kiểm tra TypeScript và tạo bản production trong dist/
npm run preview  # Xem bản production
npm run test:e2e # Kiểm tra trình duyệt desktop và mobile
npm run format   # Định dạng mã nguồn
```

Kiểm thử E2E sử dụng Google Chrome đã cài trên máy. Playwright tự chạy Vite hoặc dùng lại server tại cổng cấu hình trong `playwright.config.ts`. Có thể đổi `channel: 'chrome'` thành trình duyệt phù hợp.

## Các màn hình

| Đường dẫn | Màn hình |
| --- | --- |
| `/#/` | Khám phá, bản đồ, bộ lọc, danh sách quán |
| `/#/place/1` | Chi tiết quán, thực đơn, đánh giá |
| `/#/place/1?review=1` | Mở trực tiếp phần viết đánh giá |
| `/#/dashboard` | Dashboard, KPI và biểu đồ |
| `/#/ml` | So sánh mô hình, confusion matrix |

Điều hướng bằng hash nên có thể tải lại hoặc chia sẻ liên kết từng màn hình mà không cần cấu hình rewrite trên máy chủ.

## Mã nguồn

```text
src/
  App.tsx                 Điều hướng và trạng thái tìm kiếm
  components/Layout.tsx   Header, logo, icon và badge dùng chung
  pages/                  Bốn màn hình từ bản Figma
  data/                   Dữ liệu quán, nội dung chi tiết và thực đơn demo
  lib/places.ts           Tìm kiếm, lọc, sắp xếp, kiểm tra đánh giá
  assets/                 Ảnh hero gốc
  index.css               Theme Tailwind và CSS từ Figma
  enhancements.css        Điều khiển tương tác, accessibility, responsive
tests/                    Unit test và E2E
```

Thư mục `Khám phá Ẩm thực Việt/` giữ nguyên bản xuất để tham chiếu; ứng dụng chạy từ `frontend/` và không phụ thuộc plugin riêng của Figma. Ảnh hero, bảng màu, font Be Vietnam Pro, icon, khoảng cách và bố cục được lấy từ bản xuất. Hai giá trị mặc định của dropdown chuyển thành “Tất cả tỉnh thành” và “Tất cả điểm sao” để khớp với danh sách ban đầu; số địa điểm trên bản đồ phản ánh dữ liệu đang hiển thị.

Tìm kiếm có hỗ trợ tiếng Việt không dấu. Các bộ lọc áp dụng đồng thời lên bản đồ và danh sách. Xem chi tiết mở đúng quán đã chọn. Có sắp xếp, chọn marker, tooltip, phóng to/thu nhỏ bản đồ mô phỏng, mở bản đồ lớn, mở/thu thực đơn, lọc đánh giá, chọn sao, gửi đánh giá và đổi mô hình confusion matrix.

## Phạm vi demo

- Chưa kết nối backend hoặc mô hình ML; Dashboard và kết quả ML là số liệu mô phỏng từ Figma.
- Bản đồ là minh họa SVG theo thiết kế, chưa tích hợp dịch vụ bản đồ/GPS.
- Đánh giá mới được lưu bằng localStorage theo từng quán trên trình duyệt hiện tại. Đánh giá chưa được ML phân loại và không tự thay đổi thống kê cảm xúc mô phỏng.
- Nút lưu địa điểm giữ trạng thái trong lần xem hiện tại. Các nút lọc/xuất dữ liệu Dashboard giữ phạm vi giao diện tĩnh như bản xuất.
- Font Google Fonts và ảnh thẻ Unsplash cần kết nối mạng, giữ nguyên nguồn như thiết kế.

Ảnh kiểm tra desktop/mobile và ảnh đối chiếu bản xuất nằm trong `screenshots/`. Script `scripts/capture.mjs` dùng Vite ở cổng 5176 để chụp ảnh và kiểm tra tràn ngang tại 320, 390, 768 và 1440px; chạy server cổng đó trước khi dùng script.
