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
npm run build    # Kiểm tra TypeScript và tạo bản production trong dist/
npm run preview  # Xem bản production
npm run format   # Định dạng mã nguồn
```

Chạy lệnh npm trong `frontend/`, vì thư mục gốc của repository không có `package.json`.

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
  App.tsx                         Điều hướng và trạng thái tìm kiếm dùng chung
  pages/
    explore/
      ExplorePage.tsx             Ghép các phần của trang Khám phá
      ExplorePage.css             Bố cục bản đồ, danh sách và trạng thái rỗng
      components/
        ExploreHero.tsx           Banner đầu trang
        SearchFilters.tsx         Tìm kiếm, lọc khu vực, sao và cảm xúc
        PlacePanel.tsx            Thông tin quán đang chọn trên bản đồ
        PlaceCard.tsx             Thẻ quán trong danh sách gợi ý
    dashboard/
      DashboardPage.tsx           Ghép các phần của Dashboard
      DashboardPage.css           Bố cục, KPI và biểu đồ Dashboard
      components/                 Header, KPI và từng biểu đồ riêng
    experiment/
      ExperimentPage.tsx          Ghép các phần của trang Thực nghiệm ML
      ExperimentPage.css          Banner, dataset, bảng kết quả và matrix
      components/                 Dataset, bảng kết quả, biểu đồ, matrix, kết luận
    detail/
      DetailPage.tsx              Ghép các phần của trang Chi tiết quán
      DetailPage.css              Bố cục chung và nút trở về
      components/                 Thông tin, thực đơn, địa chỉ, cảm xúc, đánh giá
      data/reviews.ts             Đánh giá mẫu của trang Chi tiết
      lib/reviews.ts              Đọc và kiểm tra đánh giá trong localStorage
  components/
    layout/                       Header, Footer, Logo và layout.css dùng chung
    Icon.tsx                      Icon dùng chung
    Badge.tsx                     Nhãn cảm xúc dùng chung
    Badge.css                     Kiểu nhãn cảm xúc
    MapView.tsx                   Bản đồ dùng ở Khám phá và Chi tiết
    MapView.css                   Nền bản đồ, marker, tooltip, phóng to/thu nhỏ
  styles/
    base.css                      Nền trang, font, focus, reduced motion
    shared.css                    Card, nút, tiêu đề, màu và biểu đồ tròn dùng chung
  data/                           Dữ liệu quán và thực đơn demo
  lib/places.ts                   Tìm kiếm, lọc, sắp xếp, kiểm tra đánh giá
  assets/                         Ảnh được import trong mã nguồn
  index.css                       Import CSS theo thứ tự và khai báo theme Tailwind
```

Component chỉ dùng ở một page đặt trong `pages/<tên-page>/components/`. Component dùng ở nhiều page đặt trong `src/components/`. File page chủ yếu ghép các component và quản lý trạng thái cần chia sẻ giữa chúng. Ví dụ, muốn sửa bộ lọc thì mở `pages/explore/components/SearchFilters.tsx`; muốn sửa form đánh giá thì mở `pages/detail/components/ReviewForm.tsx`.

Tên folder `explore` và `experiment` là cách tổ chức mã nguồn. URL vẫn là `/#/` và `/#/ml` để các liên kết hiện có tiếp tục hoạt động.

## Chỉnh sửa CSS

CSS riêng của component Khám phá và Chi tiết nằm cạnh file `.tsx` cùng tên. Ví dụ:

| Muốn chỉnh | File CSS trong `src/` |
| --- | --- |
| Banner trang Khám phá | `pages/explore/components/ExploreHero.css` |
| Ô tìm kiếm và bộ lọc | `pages/explore/components/SearchFilters.css` |
| Thẻ quán trong danh sách | `pages/explore/components/PlaceCard.css` |
| Thông tin quán đang chọn | `pages/explore/components/PlacePanel.css` |
| Thông tin quán và thực đơn | `pages/detail/components/PlaceInfo.css` |
| Form gửi đánh giá | `pages/detail/components/ReviewForm.css` |
| Danh sách đánh giá | `pages/detail/components/ReviewsSection.css` |
| Header, menu, logo và footer | `components/layout/layout.css` |
| Biểu đồ Dashboard | `pages/dashboard/DashboardPage.css` |
| Giao diện thực nghiệm ML | `pages/experiment/ExperimentPage.css` |

Các media query responsive và rule tương tác nằm trong cùng file với phần giao diện tương ứng. Nội dung `enhancements.css` trước đây đã được gộp vào các file này.

`main.tsx` import `index.css`; `index.css` nạp CSS dùng chung trước, rồi CSS riêng của page/component để giữ thứ tự ghi đè ổn định. Khi thêm stylesheet mới, khai báo import tại `index.css` theo cùng cách.

## Các thư mục ngoài src

| Thư mục | Dùng để làm gì? | Có thể xóa không? |
| --- | --- | --- |
| `public/` | Tài nguyên tĩnh được Vite phục vụ nguyên tên và chép thẳng vào bản build. Hiện có `favicon.png`, được gọi từ `index.html` bằng `/favicon.png`. | Nên giữ; nếu xóa favicon cần sửa cả liên kết trong `index.html`. |
| `scripts/` | Script hỗ trợ phát triển, trước đây dùng chụp ảnh giao diện. | Đã xóa vì không dùng khi chạy ứng dụng. |
| `dist/` | Bản website production do `npm run build` sinh ra. Đây là thư mục dùng để triển khai hoặc chạy `npm run preview`. | Có thể xóa và build lại. Không sửa code trực tiếp ở đây. |
| `node_modules/` | Các thư viện cài bằng npm. | Có thể tạo lại bằng `npm ci`; cần có khi chạy/build. |
| `.npm-cache/` | Bộ nhớ đệm tải gói npm. | Có thể xóa khi không có lệnh npm đang chạy. |
| `screenshots/` | Ảnh chụp giao diện dùng để tham chiếu. | Đã xóa; không ảnh hưởng ứng dụng. |
| `tests/`, `test-results/`, `playwright-report/` | Mã kiểm thử và kết quả kiểm thử. | Được dùng để xác minh đợt chia code này rồi xóa theo yêu cầu. Các lệnh npm và cấu hình test cũng được dọn. |
| `docs/Khám phá Ẩm thực Việt/` | Bản xuất Figma gốc để tham chiếu. Ứng dụng chính không import từ đây. | Có thể bỏ nếu không cần bản tham chiếu. |

Thư mục `frontend/docs/` chứa bản xuất Figma để tham chiếu. Tài liệu dự án ở thư mục `docs/` tại gốc repository là phần riêng.

`tsconfig.json` đã bỏ `baseUrl` và alias `@/*` không dùng; các import hiện tại sử dụng đường dẫn tương đối.

Đợt chia code ngày 27/11/2026 đã chạy thành công build TypeScript/Vite, 4 unit test và 12 bài E2E trên Chrome desktop/mobile. Bộ test tạm, kết quả và cấu hình test đã được xóa sau khi kiểm tra theo yêu cầu. Thư viện Playwright cũng đã được gỡ vì không còn test hoặc script chụp ảnh sử dụng.

Đã xóa `dist/` để dọn thư mục làm việc. `npm run dev` không cần thư mục này; `npm run build` sẽ tạo lại khi cần bản production. Chạy build trước khi dùng `npm run preview`.

Thư mục `docs/Khám phá Ẩm thực Việt/` giữ nguyên bản xuất để tham chiếu; ứng dụng chạy từ `frontend/` và không phụ thuộc plugin riêng của Figma. Ảnh hero, bảng màu, font Be Vietnam Pro, icon, khoảng cách và bố cục được lấy từ bản xuất. Hai giá trị mặc định của dropdown chuyển thành “Tất cả tỉnh thành” và “Tất cả điểm sao” để khớp với danh sách ban đầu; số địa điểm trên bản đồ phản ánh dữ liệu đang hiển thị.

Tìm kiếm có hỗ trợ tiếng Việt không dấu. Các bộ lọc áp dụng đồng thời lên bản đồ và danh sách. Xem chi tiết mở đúng quán đã chọn. Có sắp xếp, chọn marker, tooltip, phóng to/thu nhỏ bản đồ mô phỏng, mở bản đồ lớn, mở/thu thực đơn, lọc đánh giá, chọn sao, gửi đánh giá và đổi mô hình confusion matrix.

## Phạm vi demo

- Chưa kết nối backend hoặc mô hình ML; Dashboard và kết quả ML là số liệu mô phỏng từ Figma.
- Bản đồ là minh họa SVG theo thiết kế, chưa tích hợp dịch vụ bản đồ/GPS.
- Đánh giá mới được lưu bằng localStorage theo từng quán trên trình duyệt hiện tại. Đánh giá chưa được ML phân loại và không tự thay đổi thống kê cảm xúc mô phỏng.
- Nút lưu địa điểm giữ trạng thái trong lần xem hiện tại. Các nút lọc/xuất dữ liệu Dashboard giữ phạm vi giao diện tĩnh như bản xuất.
- Font Google Fonts và ảnh thẻ Unsplash cần kết nối mạng, giữ nguyên nguồn như thiết kế.
