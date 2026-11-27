# FOODINSIGHT VN

## Tài liệu tổng quan và đặc tả hệ thống (MVP 14 ngày)

> **Tên đề tài:** Xây dựng website khám phá và phân tích mức độ yêu thích các địa điểm ăn uống dựa trên đánh giá tiếng Việt bằng học máy.
>
> **Quy mô nhóm:** 02 sinh viên · **Thời gian:** 14 ngày · **Phiên bản:** 1.0 — 19/11/2026.
>
> **Phạm vi:** Website phục vụ bài tập nhóm, tích hợp phân loại cảm xúc tiếng Việt, bản đồ tương tác, bình luận người dùng và dashboard phân tích. **Dữ liệu quán và đánh giá khởi tạo đều là mô phỏng**, phải thể hiện rõ thông báo này trên giao diện/báo cáo.

---

## 1. Tóm tắt đề tài

### 1.1. Bài toán

Người dùng muốn khám phá địa điểm ăn uống, không chỉ dựa vào tên hoặc vị trí mà còn dựa vào cảm nhận của những người đã đánh giá. Các bình luận tiếng Việt có thể dài, đa nghĩa, pha trộn lời khen và phàn nàn; đọc thủ công từng bình luận tốn thời gian.

FoodInsight VN đưa các địa điểm lên bản đồ, phân loại cảm xúc của từng bình luận bằng mô hình học máy và tổng hợp một **chỉ số yêu thích nội bộ (0–100)** để tô màu marker. Người dùng có thể tìm kiếm, lọc quán, đọc đánh giá và gửi bình luận mới. Dashboard cho phép quan sát phân bố cảm xúc, xếp hạng và xu hướng qua thời gian.

**Phân biệt khái niệm bắt buộc:**

- **Nhãn cảm xúc:** Kết quả ML đối với *một bình luận*, không phải dự đoán trực tiếp chất lượng quán.
- **Điểm yêu thích:** Chỉ số tổng hợp *nhiều bình luận* theo công thức quy ước của hệ thống; không đại diện cho đánh giá khách quan của cộng đồng ngoài đời.
- **Điểm sao:** Số sao 1–5 do người dùng nhập; hiển thị riêng, không đồng nhất với nhãn ML hay điểm yêu thích.
- **Dữ liệu demo:** Quán, bình luận, ngày tháng và điểm số giả lập để trình diễn ứng dụng, **không phải đánh giá thật về một cơ sở kinh doanh**.

### 1.2. Mục tiêu chính

1. Huấn luyện và so sánh **3 thuật toán học máy** để phân loại cảm xúc bình luận quán ăn tiếng Việt.
2. Hiển thị **12 địa điểm ăn uống giả định** trên bản đồ với marker được phân mức yêu thích.
3. Cho phép người dùng tìm kiếm, lọc, mở chi tiết địa điểm và gửi đánh giá thử nghiệm.
4. Phân tích bình luận mới, lưu kết quả, cập nhật điểm yêu thích và marker mà **không huấn luyện lại**.
5. Cung cấp dashboard trực quan và trang kết quả thực nghiệm ML.
6. Hoàn thành bản demo, kiểm thử và báo cáo theo bố cục niên luận trong **14 ngày**.

### 1.3. Phạm vi cố định (MVP)

| Nhóm | Làm trong 14 ngày | Chưa làm |
|---|---|---|
| Dữ liệu | 1 dataset train + 12 quán giả định + ~120 bình luận mô phỏng | Crawl Google Maps, thu thập dữ liệu cộng đồng quy mô lớn |
| ML | TF-IDF + Naive Bayes, Linear SVM, Logistic Regression; chọn 1 mô hình triển khai | ABSA 12 khía cạnh, PhoBERT, mô hình gợi ý cá nhân hóa |
| Người dùng | Xem map, tìm/lọc, chi tiết quán, gửi nhận xét | Đăng nhập, phân quyền, quản lý tài khoản |
| Map | Marker 4 trạng thái, popup, danh sách tương ứng | Dẫn đường, bản đồ toàn Việt Nam, cập nhật theo GPS |
| Dashboard | KPI, donut, bar, line, danh sách review | Phân tích chủ quán nhiều chi nhánh, báo cáo doanh thu |
| Quản trị | Seed lại dữ liệu bằng script; trang kết quả ML | CMS hoàn chỉnh, chức năng duyệt bài nâng cao |

---

## 2. Người dùng và các chức năng

### 2.1. Tác nhân

**Khách truy cập (User):** Sử dụng website không cần tài khoản. Có thể khám phá quán và gửi bình luận trong môi trường demo.

**Người trình diễn/quản lý dữ liệu (Developer):** Chạy script import/seed; chạy huấn luyện; bật backend, kiểm tra chỉ số và giới thiệu kết quả. Không xây role đăng nhập riêng ở MVP.

### 2.2. Danh sách chức năng bắt buộc

| Mã | Chức năng | Mức ưu tiên | Tiêu chí đầu ra |
|---|---|---|---|
| F01 | Xem bản đồ quán ăn | P0 | Hiển thị được 12 marker theo tọa độ demo |
| F02 | Màu marker theo mức yêu thích | P0 | Xanh, vàng, đỏ hoặc xám tùy dữ liệu |
| F03 | Tìm kiếm/lọc quán | P0 | Lọc theo tên, loại quán, mức yêu thích |
| F04 | Xem popup/thông tin chi tiết | P0 | Tên, loại, vị trí demo, số bình luận và điểm |
| F05 | Xem danh sách bình luận | P0 | Bình luận, sao, thời gian, nhãn cảm xúc |
| F06 | Viết bình luận | P0 | Nội dung + sao 1–5; kiểm tra hợp lệ |
| F07 | Phân tích cảm xúc qua API | P0 | Trả nhãn do mô hình đã train dự đoán |
| F08 | Lưu bình luận, cập nhật map | P0 | SQLite lưu review; marker cập nhật sau submit |
| F09 | Dashboard tổng quan | P0 | KPI, donut, bar, line lấy dữ liệu từ API |
| F10 | Trang kết quả thực nghiệm | P0 | So sánh Accuracy, Macro-F1, confusion matrix |
| F11 | Trạng thái loading/error/empty | P1 | Không để giao diện trắng khi chưa có dữ liệu |
| F12 | Responsive | P1 | Xem tốt trên desktop, dùng được trên mobile |
| F13 | Reset dữ liệu demo | P1 | Script thao tác thủ công để demo lặp lại |

**Quy tắc ưu tiên:** P0 bắt buộc. P1 hoàn thiện khi P0 hoạt động ổn định.

---

## 3. Dữ liệu sử dụng

### 3.1. Dataset huấn luyện Machine Learning

**Vietnamese Restaurant Review Sentiment**

- Nguồn: https://huggingface.co/datasets/pqthinh232/vietnamese-restaurant-review-sentiment-dataset
- Quy mô hiển thị trên trang dữ liệu: **32.713 dòng** (gồm train, validation và test).
- Các trường quan sát được: `review_id`, `review`, `label`.
- Giá trị nhãn quan sát được: `0`, `1`, `2`.
- **Chú ý:** Dataset card chưa giải thích rõ định nghĩa chính thức của từng nhãn. Tuyệt đối không tự khẳng định `2 = trung lập` khi chưa kiểm tra. Mẫu hiển thị cho thấy nhãn 2 có thể gồm các phản hồi pha trộn.

**Checklist trước khi train (ngày 1):**

1. Tải đủ train/validation/test, thống kê số dòng và phân bố từng nhãn.
2. Xem ngẫu nhiên ít nhất 30–50 mẫu mỗi lớp; lập bảng đối chiếu nội dung–nhãn, lưu ví dụ và các trường hợp gây tranh cãi.
3. Kiểm tra dữ liệu rỗng, ký tự bất thường, bản ghi trùng chính xác và trùng giữa các split.
4. Chốt bảng mapping nhãn sang tên hiển thị *chỉ sau khi xác minh*: `negative`, `positive`, `mixed_or_neutral` (tên cuối do nhóm quyết định và giải thích trong báo cáo).
5. Xác minh quyền sử dụng/tái phân phối nếu dự định công khai dữ liệu hoặc sản phẩm; bản demo không được mặc định có quyền tái phát hành corpus.

**Nguyên tắc:** Các mẫu từ dataset trên **không chứa ID quán và tọa độ xác thực**, vì thế *không* gán ngẫu nhiên chúng cho quán thật rồi tuyên bố đó là đánh giá có thật.

### 3.2. Dataset địa điểm mô phỏng

- File: `data/demo/restaurants.csv`.
- **12 quán giả định** tại một không gian bản đồ mô phỏng quanh Cần Thơ.
- Gồm các loại: bún bò, cơm tấm, hủ tiếu, bánh xèo, lẩu, đồ chay, cà phê, trà sữa, v.v.
- Mỗi dòng: `id`, `name`, `category`, `description`, `latitude`, `longitude`, `demo_address`, `is_demo`.
- Dùng tọa độ **giả định chỉ để kiểm tra bản đồ**, không tuyên bố là địa chỉ thật và không trùng tên thương hiệu/quán có thật có thể bị ảnh hưởng bởi điểm giả lập.

Ví dụ cấu trúc (tọa độ chỉ mang tính minh họa):

```csv
id,name,category,description,latitude,longitude,demo_address,is_demo
R001,Quan Bun Bo Demo A,Bun bo,Quan gia dinh,10.0300,105.7800,Khu vuc minh hoa - Can Tho,true
R002,Quan Com Tam Demo B,Com tam,Quan gia dinh,10.0400,105.7700,Khu vuc minh hoa - Can Tho,true
```

> **Không nhập những ví dụ này thành địa điểm có thật.** Giao diện gắn nhãn rõ: “Địa điểm/đánh giá mô phỏng phục vụ học tập”.

### 3.3. Dataset đánh giá mô phỏng

- File: `data/demo/reviews.csv`.
- Mục tiêu **120 bình luận cho 12 quán** (bình quân 10/quán), phân bổ tích cực/tiêu cực/hỗn hợp đa dạng; các bình luận do nhóm tự soạn, không mạo danh người dùng thực.
- Mỗi review: `id`, `restaurant_id`, `content`, `rating`, `created_at`, `is_demo`.
- Nội dung *có dấu*, gồm trường hợp khen, chê, phủ định, teencode và đánh giá hai chiều.
- Ngày/tháng giả định phục vụ các biểu đồ xu hướng, phải gắn nhãn “dữ liệu mô phỏng” trên biểu đồ.

```csv
id,restaurant_id,content,rating,created_at,is_demo
D001,R001,"Món ăn rất ngon, phục vụ nhanh và nhiệt tình.",5,2026-10-10T12:00:00+07:00,true
D002,R001,"Giá hơi cao, đợi món lâu nhưng nhân viên thân thiện.",3,2026-10-13T18:00:00+07:00,true
D003,R002,"Cơm khô, món ăn nguội và phục vụ chậm.",2,2026-10-16T11:30:00+07:00,true
```

**Không sử dụng 120 review mô phỏng để đo Accuracy/F1 chính thức**, vì không phải tập kiểm thử độc lập được gán nhãn và tuyển chọn theo quy trình học thuật. Có thể dùng chúng để kiểm thử đầu-cuối và xem những lỗi thường gặp của mô hình.

### 3.4. Vòng đời dữ liệu

```mermaid
flowchart TD
  A[Dataset HF: văn bản + nhãn] --> B[Train và đánh giá 3 mô hình]
  B --> C[Chọn pipeline tốt nhất và lưu joblib]
  D[12 quán giả định] --> E[Seed SQLite]
  F[120 bình luận mô phỏng] --> G[Batch inference bằng pipeline đã lưu]
  C --> G
  G --> E
  E --> H[GET API bản đồ và dashboard]
  I[User nhập đánh giá mới] --> J[POST API: dự đoán + lưu SQLite]
  C --> J
  J --> H
```

**Câu trả lời kỹ thuật quan trọng:** Khi user mở website, frontend **chỉ đọc các dữ liệu và kết quả đã lưu**; không chạy lại toàn bộ ML. ML chạy **một lần trước khi demo** để xử lý 120 review và **mỗi khi user gửi bình luận mới**.

---

## 4. Kiến trúc và công nghệ

### 4.1. Stack chốt

| Thành phần | Công nghệ | Lý do |
|---|---|---|
| Frontend | React + Vite + TypeScript (hoặc JS nếu nhóm quen) | Xây UI theo component, thao tác nhanh |
| Giao diện | Tailwind CSS; shadcn/ui tùy tiến độ | UI nhất quán |
| Bản đồ | Leaflet + React Leaflet, tile OpenStreetMap | Dễ tạo marker và popup; ghi attribution |
| Biểu đồ | Recharts | Donut, bar, line và tooltip dễ làm |
| Backend | FastAPI | Tích hợp Python ML và API |
| Database | SQLite + SQLAlchemy | Đơn giản, đủ cho demo |
| NLP/ML | scikit-learn + TF-IDF | Thích hợp thuật toán truyền thống đã học |
| Lưu mô hình | joblib | Dễ nạp pipeline nhất quán |
| Báo cáo | Markdown/Word/PDF theo yêu cầu giảng viên | Chụp giao diện và kết quả thực nghiệm |

**Tránh phức tạp hóa:** Không thêm microservices, Redis, Docker bắt buộc, cloud DB, Google Maps Places API hay đăng nhập nếu chưa xong luồng P0.

### 4.2. Sơ đồ kiến trúc

```mermaid
flowchart LR
  U[Người dùng] --> FE[React UI]
  FE --> MAP[React Leaflet]
  FE --> CH[Recharts]
  FE <-->|REST JSON| API[FastAPI]
  API <--> DB[(SQLite)]
  API --> MODEL[Pipeline TF-IDF + classifier]
  MAP --> TILE[OSM tiles / attribution]
```

### 4.3. Cấu trúc thư mục gợi ý

```text
foodinsight-vn/
├── frontend/
│   ├── src/
│   │   ├── pages/              # MapPage, RestaurantDetail, Dashboard, Experiments
│   │   ├── components/         # Navbar, RestaurantCard, MapView, ReviewForm, Chart...
│   │   ├── services/api.ts
│   │   ├── types/
│   │   └── App.tsx
│   └── package.json
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── db.py
│   │   ├── models.py          # SQLite/SQLAlchemy
│   │   ├── schemas.py         # Pydantic DTO
│   │   ├── routes/            # restaurants, reviews, analytics
│   │   ├── services/sentiment.py
│   │   └── services/scoring.py
│   ├── ml_artifacts/
│   │   ├── models/            # <model_key>.joblib (svm, dt, knn, ann, lr...)
│   │   ├── label_mapping.json
│   │   └── experiments.json   # metrics + confusion matrix của từng mô hình
│   ├── scripts/seed_demo.py
│   └── requirements.txt
├── ml/
│   ├── train_sentiment.ipynb
│   └── figures/               # confusion matrix, comparisons
├── data/demo/
│   ├── restaurants.csv
│   └── reviews.csv
├── docs/
│   └── screenshots/
├── README.md
└── .gitignore
```

---

## 5. Thiết kế Database

### 5.1. Sơ đồ quan hệ

```mermaid
erDiagram
  RESTAURANTS ||--o{ REVIEWS : has
  RESTAURANTS {
    string id PK
    string name
    string category
    string description
    float latitude
    float longitude
    string demo_address
    boolean is_demo
  }
  REVIEWS {
    string id PK
    string restaurant_id FK
    string content
    integer rating
    string sentiment
    string raw_label
    string model_version
    datetime created_at
    boolean is_demo
    string status
  }
```

### 5.2. Bảng `restaurants`

| Cột | Kiểu | Ghi chú |
|---|---|---|
| `id` | TEXT PK | Mã `R001`... |
| `name` | TEXT NOT NULL | Tên giả định |
| `category` | TEXT | Hủ tiếu, cơm, trà sữa... |
| `description` | TEXT | Thông tin mô phỏng |
| `latitude` | REAL | Tọa độ map |
| `longitude` | REAL | Tọa độ map |
| `demo_address` | TEXT | Không phải địa chỉ xác minh |
| `is_demo` | BOOLEAN | Luôn `true` với dữ liệu seed |

### 5.3. Bảng `reviews`

| Cột | Kiểu | Ghi chú |
|---|---|---|
| `id` | TEXT PK | UUID hoặc mã `D001`... |
| `restaurant_id` | TEXT FK | Trỏ đến `restaurants.id` |
| `content` | TEXT NOT NULL | Nội dung đánh giá |
| `rating` | INTEGER | Từ 1 đến 5 |
| `sentiment` | TEXT | `positive`, `negative`, `mixed_or_neutral` sau khi xác minh mapping |
| `raw_label` | TEXT | Nhãn gốc ML dự đoán (ví dụ `0`, `1`, `2`) |
| `model_version` | TEXT | Lần huấn luyện được sử dụng |
| `created_at` | DATETIME | UTC trong DB; hiển thị múi giờ Việt Nam |
| `is_demo` | BOOLEAN | `true` seed, `false` bình luận người dùng gửi thử |
| `status` | TEXT | `visible` / `hidden` |

**Ràng buộc:** Bật foreign key SQLite; `rating BETWEEN 1 AND 5`; `length(trim(content))` từ 5 đến 1000 ký tự; tạo index `(restaurant_id, created_at)` và `(sentiment)`. Chỉ tính thống kê từ review `status='visible'`.

**Không bắt buộc lưu `popularity_score` trong DB**: có thể tính lúc API truy vấn; với 12 quán và ~120 đánh giá vẫn rất nhẹ. Nếu sau này dữ liệu lớn thì lưu cache/tổng hợp riêng.

---

## 6. Machine Learning: từ train đến sử dụng

### 6.1. Quy trình train offline

1. `load_dataset(...)` tải dataset chính.
2. Phân tích phân bố nhãn và đối chiếu ý nghĩa bằng ví dụ thực tế; làm sạch dữ liệu rỗng/trùng.
3. Chuẩn hóa Unicode, khoảng trắng, có thể thử tách từ tiếng Việt; **không xóa từ phủ định** như `không`, `chẳng`, `chưa`.
4. Vector hóa văn bản với `TfidfVectorizer(ngram_range=(1,2))` (tối ưu tham số trên validation).
5. So sánh **MultinomialNB**, **LinearSVC**, **LogisticRegression** trong cùng tập train/validation/test.
6. Chọn mô hình dựa trên **Macro F1** (ưu tiên) và Accuracy; thêm Precision, Recall theo lớp, Confusion Matrix.
7. Đánh giá test **một lần cuối** sau khi đã chốt mô hình và tham số; không dùng test để tối ưu.
8. Lưu **toàn bộ `Pipeline(TF-IDF, classifier)`** bằng `joblib`, lưu mapping nhãn và `experiments.json`.

**Quan trọng:** Fit TF-IDF chỉ trên dữ liệu train của từng thí nghiệm, tuyệt đối không fit trên train+validation+test trước khi đánh giá. Không lấy dữ liệu demo làm dữ liệu train/test chính thức.

### 6.2. Bảng thực nghiệm mẫu (chưa có số thật)

| Mô hình | Accuracy | Macro F1 | Ghi chú |
|---|---:|---:|---|
| TF-IDF + MultinomialNB | — | — | Baseline |
| TF-IDF + LinearSVC | — | — | SVM tuyến tính |
| TF-IDF + LogisticRegression | — | — | Đối chứng tuyến tính |

Chỉ điền chỉ số từ notebook thực tế. Với `LinearSVC` không có `predict_proba()` mặc định; **MVP không cần hiển thị phần trăm độ tin cậy** nếu chưa hiệu chỉnh hoặc chọn mô hình hỗ trợ xác suất.

### 6.3. Dự đoán khởi tạo (batch inference)

```text
Khi triển khai lần đầu:
1. Huấn luyện xong và lưu pipeline
2. Seed 12 quán
3. Đọc 120 bình luận demo
4. Dùng pipeline dự đoán từng bình luận (hoặc predict theo batch)
5. Lưu raw_label, sentiment, model_version vào SQLite
6. API tổng hợp score, nhãn và số lượng
7. Người dùng mở trang → marker đã có màu (nếu đủ review)
```

Script seed phải **idempotent**: chạy lại không nhân đôi review; có tùy chọn `--reset-demo` để xóa riêng dữ liệu mô phỏng trước khi import lại.

### 6.4. Dự đoán thời gian dùng thử (online inference)

```text
User chọn quán → Nhập bình luận + rating
    → POST /api/reviews
    → Kiểm tra dữ liệu
    → Nạp pipeline đã có trong bộ nhớ backend
    → predict(content)
    → Ghi SQLite
    → Tính lại phân bố và score cho quán
    → Trả JSON review + thống kê mới
    → Frontend cập nhật chi tiết quán, map, chart
```

**Không train lại khi user gửi bình luận.** Backend nạp sẵn các pipeline đã train vào bộ nhớ lúc khởi động và gọi `predict()` bằng mô hình đang active.

### 6.5. Đổi mô hình và chạy lại phân tích (Re-analyze)

1. Người dùng/Developer chọn mô hình khác trên trang Thực nghiệm ML (ví dụ chuyển từ `svm` sang `dt`, `knn`, `ann`, `lr`).
2. Gọi `POST /api/models/switch` với `model_key`.
3. Backend chuyển mô hình active trong bộ nhớ, chạy lại `predict()` trên toàn bộ bình luận `status='visible'` trong SQLite, cập nhật `raw_label`, `sentiment`, `model_version`.
4. Map và Dashboard tự động phản ánh `popularity_score` và phân bố cảm xúc mới theo mô hình vừa chọn.

### 6.6. Giới hạn của ML

- Kết quả là **cảm xúc tổng thể**, không phân biệt tự động từng khía cạnh đồ ăn, phục vụ, giá và không gian.
- Văn bản pha trộn tích cực/tiêu cực có thể gây nhầm lẫn; biểu diễn nhãn thứ ba phải đúng với quy tắc dữ liệu.
- Model có thể sai với teencode, sarcasm, câu phủ định phức tạp, review rất dài và lĩnh vực quán ăn mới.
- Không dùng kết quả ML để khẳng định một cơ sở kinh doanh ngoài đời tốt/xấu.

---

## 7. Quy tắc tính điểm yêu thích và marker

### 7.1. Công thức đề xuất cho MVP

Với `P` là số review **tích cực**, `M` là số review **nhóm thứ ba** (trung lập/hỗn hợp — chốt tên sau khi xác minh nhãn), `N` là tổng số review hiển thị hợp lệ:

\[
\operatorname{Score}=100\times\frac{P+0.5M+2.5}{N+5}
\]

Giải thích: `2.5` và `5` là tham số làm trơn về mức 50/100, để một vài review không làm điểm nhảy quá cực đoan. Đây là **quy tắc thiết kế sản phẩm** có thể điều chỉnh, không phải kết quả trực tiếp từ mô hình ML.

Ví dụ **giả định**: `P=6`, `M=2`, `N=10` → `Score = 100 × (6+1+2.5)/15 ≈ 63.3` → mức trung bình.

### 7.2. Màu sắc

| Điều kiện | Trạng thái | Màu marker |
|---|---|---|
| `N < 5` | Chưa đủ đánh giá | Xám |
| `N >= 5` và `Score >= 65` | Yêu thích cao | Xanh lá |
| `N >= 5` và `40 <= Score < 65` | Trung bình | Vàng |
| `N >= 5` và `Score < 40` | Yêu thích thấp | Đỏ |

- Ngưỡng chỉ mang tính **minh họa MVP**; nêu rõ trong báo cáo.
- Nếu review bị ẩn, phải bỏ khỏi `N`, `P`, `M`.
- **Không cộng thẳng Google Rating vào Score** vì dữ liệu nguồn và phương pháp đo khác nhau.
- Khi nhóm chưa xác minh được cách hiểu nhãn `2`, tạm hiển thị “nhóm cảm xúc thứ ba” trong giao diện phát triển; không gọi nhầm là trung lập.

---

## 8. Thiết kế UI/UX — 4 trang

### 8.1. Navigation

```text
[FoodInsight VN]  [Khám phá]  [Dashboard]  [Thực nghiệm ML]
                                       [Dữ liệu mô phỏng]
```

**Trang mặc định là `Khám phá` (Map), không phải Dashboard.** Luôn có nhãn “Demo — địa điểm và đánh giá mô phỏng” ở header/breadcrumb.

### 8.2. Trang 1: Khám phá quán ăn (`/` hoặc `/explore`)

**Bố cục desktop:**

```text
+------------------ HEADER & NAV -------------------------------+
| Tìm theo tên quán...     [Loại quán v] [Mức yêu thích v]        |
+--------------------------+------------------------------------+
| DANH SÁCH QUÁN           | BẢN ĐỒ LEAFLET                     |
| - Tên quán A             |    ● xanh   ● vàng                 |
| - Mức yêu thích          |       ● đỏ     ● xám               |
| - Số lượng đánh giá      |                                    |
| - Xem chi tiết           | Popup: tên, điểm, số bình luận     |
+--------------------------+------------------------------------+
| Chú giải: Xanh / Vàng / Đỏ / Xám  •  Dữ liệu demo              |
+----------------------------------------------------------------+
```

**Các tương tác:**

1. Vừa vào website: `GET /api/restaurants` → hiển thị 12 quán, marker từ score backend.
2. Chọn mức yêu thích → lọc cả marker lẫn danh sách bên trái.
3. Nhập tên quán hoặc chọn loại quán → cập nhật danh sách.
4. Click marker → popup; click “Xem chi tiết” → `/restaurants/:id`.
5. Nếu một quán chưa có đủ review, hiển thị marker xám kèm lý do.

**Mobile:** Danh sách có thể thu gọn thành bottom sheet; bản đồ chiếm phần lớn màn hình.

### 8.3. Trang 2: Chi tiết quán (`/restaurants/:id`)

**Thành phần UI:**

- Banner/tên quán/loại quán/mô tả và địa chỉ demo.
- Điểm yêu thích 0–100, trạng thái (xanh/vàng/đỏ/xám), tổng bình luận; số sao trung bình hiển thị *riêng* nếu có.
- Donut tỷ lệ các nhóm cảm xúc của riêng quán.
- Danh sách review (nội dung, sao, nhãn, thời gian, trạng thái demo).
- Form “Viết đánh giá”: sao 1–5 + textarea 5–1000 ký tự + nút Gửi.
- Khi submit: hiện loading → nhãn kết quả → reload dữ liệu quán và thống kê; đồng thời map cập nhật khi quay lại trang khám phá.

### 8.4. Trang 3: Dashboard (`/dashboard`)

**KPI cards:** Tổng quán, tổng review, tỷ lệ tích cực, số quán có ít nhất 5 review.

| Biểu đồ | Dữ liệu đầu vào | Chức năng |
|---|---|---|
| Donut | Số review theo sentiment | Nhìn tổng quan cơ cấu cảm xúc |
| Bar ngang | Score theo quán | So sánh top/bottom địa điểm |
| Line | Review theo ngày/tuần | Xu hướng số lượng/khối lượng phản hồi |
| Table | Review gần đây | Đọc nội dung và kết quả phân loại |

**Bộ lọc:** Tất cả quán / một quán, khoảng ngày; ghi chú tất cả thời gian seed là mô phỏng.

**Không làm:** ABSA, word cloud phức tạp, địa bàn theo quận/huyện nếu dữ liệu không có.

### 8.5. Trang 4: Thực nghiệm ML (`/experiments`)

- Mô tả dataset (`train`/`validation`/`test`), định nghĩa 3 nhãn (`0 = Negative`, `1 = Positive`, `2 = Neutral`).
- Bảng so sánh các mô hình với đầy đủ chỉ số: **Precision, Recall, Accuracy, Macro F1, AUC, MAE, RMSE, MSE, Time** (train & test inference).
- Bộ chọn mô hình (SVM, DT, KNN, ANN, LR...) để xem **Confusion Matrix** và chỉ số chi tiết của từng mô hình (dữ liệu từ `experiments.json` / API).
- Nút **“Áp dụng mô hình & chạy lại phân tích”**: gọi `POST /api/models/switch` để đổi mô hình active và re-predict toàn bộ bình luận trong DB; hiển thị trạng thái loading/kết quả cập nhật.
- Ô **“Thử dự đoán nhanh”**: nhập câu bất kỳ hoặc chọn 1 review mẫu để gọi `POST /api/predict` (không lưu DB), xem nhãn và xác suất từng lớp theo model đang chọn.
- Tên mô hình đang active, tiền xử lý và giới hạn.
- **Đây là trang minh họa kết quả học thuật và chuyển đổi mô hình thử nghiệm, không phải bảng số liệu vận hành của các quán.**

### 8.6. UI state bắt buộc

- **Loading:** Skeleton/spinner trong lúc gọi API hoặc submit.
- **Empty:** Không có quán theo bộ lọc / quán chưa có đánh giá.
- **Error:** Backend lỗi, form sai, model chưa tải, map tile lỗi.
- **Success:** Gửi đánh giá thành công và có nhãn dự đoán.
- **Demo disclosure:** Nhãn dữ liệu mô phỏng cố định, không giấu ở footer.

---

## 9. API contract (FastAPI)

Tiền tố gợi ý `/api`. JSON dùng `snake_case` nhất quán.

| Method | Endpoint | Chức năng |
|---|---|---|
| GET | `/api/health` | Kiểm tra backend/model sẵn sàng |
| GET | `/api/restaurants` | Danh sách quán, điểm và trạng thái marker; filter `q`, `category`, `level` |
| GET | `/api/restaurants/{id}` | Chi tiết, điểm, phân bố cảm xúc của 1 quán |
| GET | `/api/restaurants/{id}/reviews` | Bình luận theo quán, phân trang |
| POST | `/api/reviews` | Dự đoán sentiment, lưu review, trả thống kê mới |
| GET | `/api/analytics/summary` | KPI và phân bố cảm xúc toàn hệ thống |
| GET | `/api/analytics/restaurants` | So sánh score các quán |
| GET | `/api/analytics/timeline` | Thống kê theo ngày/tuần |
| GET | `/api/experiments` | Kết quả các mô hình (`Precision, Recall, Acc, F1, AUC, MAE, RMSE, MSE, Time` + `confusion_matrix`) từ `experiments.json` |
| GET | `/api/models` | Danh sách các mô hình đã nạp và `active_model` hiện tại |
| POST | `/api/models/switch` | Đổi `active_model`, chạy lại `predict()` cho toàn bộ review trong SQLite và trả số lượng bản ghi đã cập nhật |
| POST | `/api/predict` | Dự đoán thử 1 `content` bất kỳ (tùy chọn `model_key`), trả `raw_label`, `sentiment`, `probabilities` và **không lưu DB** |

### 9.1. Ví dụ response `GET /api/restaurants`

```json
[
  {
    "id": "R001",
    "name": "Quán Bún Bò Demo A",
    "category": "Bún bò",
    "latitude": 10.03,
    "longitude": 105.78,
    "review_count": 10,
    "popularity_score": 63.3,
    "popularity_level": "medium",
    "is_demo": true
  }
]
```

> Dữ liệu JSON ở trên là **minh họa cấu trúc**. Score thật phải được tính sau khi ML dự đoán trên seed.

### 9.2. Ví dụ request `POST /api/reviews`

```json
{
  "restaurant_id": "R001",
  "content": "Món ăn ngon nhưng chờ phục vụ hơi lâu.",
  "rating": 4
}
```

Response (minh họa hình dạng, không giả định kết quả ML):

```json
{
  "review": {
    "id": "uuid-generated-by-server",
    "restaurant_id": "R001",
    "content": "Món ăn ngon nhưng chờ phục vụ hơi lâu.",
    "rating": 4,
    "sentiment": "<predicted-sentiment>",
    "created_at": "<server-generated-timestamp>",
    "is_demo": false
  },
  "restaurant_summary": {
    "review_count": "<updated-count>",
    "popularity_score": "<updated-score>",
    "popularity_level": "<updated-level>"
  }
}
```

**Định nghĩa API:** Trường JSON minh họa bằng chuỗi `<...>` là placeholder trong tài liệu, thực thi API phải trả đúng kiểu số/ngày khi chạy.

### 9.3. Validation và lỗi

- `400/422`: Sai ID quán, thiếu nội dung, sao ngoài 1–5, văn bản quá dài/ngắn.
- `404`: Không tìm thấy quán.
- `500/503`: Pipeline ML không sẵn sàng; không lưu review “đã phân loại” nếu chưa có dự đoán hợp lệ.
- Giới hạn tốc độ gửi đánh giá đơn giản nếu có thể; tránh spam làm sai lệch mức yêu thích.
- Không lưu địa chỉ IP, tên thật hay thông tin nhạy cảm không cần thiết.

---

## 10. Các flow nghiệp vụ quan trọng

### Flow A — Mở map lần đầu

```mermaid
sequenceDiagram
  participant U as User
  participant FE as React
  participant API as FastAPI
  participant DB as SQLite
  U->>FE: Mở /explore
  FE->>API: GET /api/restaurants
  API->>DB: Lấy quán + thống kê sentiment
  DB-->>API: Dữ liệu đã lưu
  API-->>FE: JSON marker + score + level
  FE-->>U: Render map, marker và bộ lọc
  Note over API,DB: Không chạy predict() mới ở luồng này
```

### Flow B — Gửi đánh giá mới

```mermaid
sequenceDiagram
  participant U as User
  participant FE as React
  participant API as FastAPI
  participant ML as ML Pipeline
  participant DB as SQLite
  U->>FE: Gửi sao + bình luận
  FE->>API: POST /api/reviews
  API->>API: Validate
  API->>ML: predict(content)
  ML-->>API: Nhãn cảm xúc
  API->>DB: INSERT review + sentiment
  DB-->>API: OK
  API->>DB: Tính lại score + số review
  DB-->>API: Thống kê mới
  API-->>FE: Review + summary
  FE-->>U: Kết quả và UI được cập nhật
```

### Flow C — Xem dashboard

1. User vào `/dashboard`.
2. Frontend gọi `GET /api/analytics/summary`, `/restaurants`, `/timeline`.
3. Backend nhóm dữ liệu review theo quán/sentiment/ngày (dữ liệu seed + user).
4. Frontend hiển thị KPI, donut, bar, line và bộ lọc.
5. User đổi khoảng ngày/quán → gọi lại endpoint với query phù hợp → chart cập nhật.

---

## 11. Kế hoạch 14 ngày — 2 sinh viên

**Phân công chính:**

- **SV1 — Data/ML + Backend:** Kiểm tra dataset, train, API, DB, seed, tính score, kiểm thử logic.
- **SV2 — UI/Frontend + Dashboard:** Wireframe, React, Leaflet, forms, charts, responsive, trải nghiệm demo.
- **Cả hai:** Chốt API từ ngày 1, kiểm thử tích hợp hằng ngày, đồng biên soạn báo cáo.

| Ngày | SV1 | SV2 | Mốc cần đạt |
|---|---|---|---|
| **1** | Kiểm tra schema/nhãn dataset; phác thảo API/DB | Sitemap, wireframe, giao diện màu/typography | Chốt phạm vi và API |
| **2** | EDA, trùng lặp, tiền xử lý | Khởi tạo React, router, layout | UI skeleton + notebook đọc data |
| **3** | Train Naive Bayes & Logistic Regression | Map Leaflet, marker demo tĩnh | Có baseline ML và map |
| **4** | Train SVM, tuning validation | Sidebar, tìm kiếm/lọc map | Đủ 3 mô hình và bộ lọc |
| **5** | Chọn model, test cuối, lưu joblib | Trang chi tiết quán | ML pipeline + detail page |
| **6** | SQLite, `restaurants`/`reviews`, seed script | Form đánh giá, review list | DB + form sẵn sàng |
| **7** | FastAPI `GET` & `POST`, inference | Kết nối form, hiển thị nhãn | **End-to-end đầu tiên** |
| **8** | Batch predict 120 review, tính Score | Marker theo màu từ API | Có score dữ liệu seed |
| **9** | API KPI, sentiment summary | Dashboard KPI, donut | Dashboard đọc DB thật |
| **10** | API timeline, ranking | Bar, line, bảng review | Dashboard đủ 3 chart |
| **11** | Kết quả thí nghiệm, ảnh confusion matrix | Trang thực nghiệm ML | Các trang P0 hoàn chỉnh |
| **12** | Unit/integration test, sửa lỗi | Responsive, loading/error/empty | Đạt checklist test |
| **13** | Viết phần dữ liệu/ML/thực nghiệm | Viết phần phân tích/thiết kế/UI | Có bản nháp báo cáo |
| **14** | Kiểm tra tái lập seed, chạy demo | Chụp giao diện, slide demo, rà soát | Nộp demo + báo cáo |

### 11.1. Mốc bảo vệ tiến độ

- **Ngày 4:** Map có marker; 3 mô hình đã chạy được.
- **Ngày 7:** Một review mới gửi từ UI được phân loại và lưu DB.
- **Ngày 10:** Map màu theo score từ DB, dashboard biểu diễn seed.
- **Ngày 14:** Trình diễn trọn luồng, đủ bảng chỉ số thực nghiệm và quyển báo cáo.

### 11.2. Nếu chậm tiến độ

1. Chốt **Linear SVM hoặc Logistic Regression** tốt nhất trên validation; bỏ mọi model nâng cao.
2. Ưu tiên form → API → SQLite → cập nhật marker trước trang thí nghiệm đẹp.
3. Dùng static `experiments.json` và hình Confusion Matrix từ notebook; không cần tính lại metric tại frontend.
4. Nếu ngày 10 dashboard chưa xong, giảm xuống **3 biểu đồ** (Donut, Bar, Line), bỏ bộ lọc nâng cao.
5. Giữ nguyên nhãn “Demo” và chưa triển khai chức năng đăng nhập.

---

## 12. Kịch bản demo trước giảng viên (5–7 phút)

1. **Giới thiệu (30–45 giây):** Bài toán và hai nguồn dữ liệu: dataset train thật, dữ liệu vị trí/review mô phỏng.
2. **Khám phá map (1 phút):** Di chuyển, zoom, lọc xanh/vàng/đỏ, xem marker xám.
3. **Chi tiết quán (1 phút):** Mở popup → chi tiết → đọc review và biểu đồ sentiment.
4. **Thử ML (1–2 phút):** Nhập bình luận mới, chọn sao, gửi; giao diện hiển thị nhãn model dự đoán.
5. **Cập nhật dữ liệu (1 phút):** Số lượng review thay đổi, score/màu cập nhật theo ngưỡng; nếu score chưa đổi mức màu thì giải thích điểm số đã đổi mà chưa qua ngưỡng.
6. **Dashboard (1 phút):** KPI + donut + bar + line; lọc một quán.
7. **Thực nghiệm (30–60 giây):** So sánh ba mô hình, chọn best model theo Macro F1.

**Mẹo demo hợp lệ:** Chuẩn bị trước một quán có điểm gần ngưỡng để việc gửi bình luận *có khả năng* đổi màu; không sửa nhãn dự đoán hoặc gán màu cứng. Nếu màu không đổi, vẫn minh họa được quá trình Score cập nhật.

---

## 13. Kiểm thử và tiêu chí nghiệm thu

### 13.1. Checklist chức năng

- [ ] `GET /api/health` báo model đã nạp thành công.
- [ ] Seed chạy hai lần không nhân đôi 12 quán và 120 review.
- [ ] Map có đúng 12 marker demo, có nhãn mô phỏng.
- [ ] Marker xám nếu `review_count < 5`.
- [ ] Xanh/vàng/đỏ khớp `popularity_score` và ngưỡng.
- [ ] Tìm kiếm/lọc cập nhật cả list và marker.
- [ ] Chọn marker mở đúng quán; trang detail hiển thị đúng review của quán.
- [ ] Form chặn bình luận trống/sai số sao/quá dài.
- [ ] `POST /api/reviews` gọi **model đã train**, lưu review và trả nhãn.
- [ ] Gửi review làm số lượng review tăng đúng 1; không tăng ở quán khác.
- [ ] Score backend tính lại đúng; frontend cập nhật không cần refresh toàn trang (hoặc refetch hợp lý).
- [ ] KPI, donut, bar và line nhất quán với DB.
- [ ] Trang ML có bảng metric thật, không điền giá trị giả định.
- [ ] Sửa lỗi backend hoặc mất kết nối được thông báo rõ.
- [ ] Giao diện dùng được trên màn hình điện thoại cơ bản.

### 13.2. Checklist thực nghiệm ML

- [ ] Mô tả đúng ý nghĩa 3 nhãn và cách xử lý nhãn mơ hồ.
- [ ] Thống kê phân bố từng lớp và số lượng train/validation/test.
- [ ] Kiểm tra trùng lặp/near duplicate, tránh rò rỉ giữa split.
- [ ] Fit TF-IDF chỉ trên train; dùng validation để tuning.
- [ ] So sánh 3 mô hình trên cùng tập test cuối và cùng chính sách tiền xử lý.
- [ ] Trình bày Accuracy, Macro F1, Confusion Matrix và nhận xét lớp yếu.
- [ ] Kiểm tra vài ví dụ tiếng Việt dễ sai: phủ định, khen-chê, slang.
- [ ] Lưu pipeline và mapping nhãn, chạy lại được inference trên máy demo.

### 13.3. Tiêu chí hoàn thành (Definition of Done)

Một chức năng được xem là xong khi **UI có thể thao tác, API trả dữ liệu đúng, dữ liệu lưu/đọc được, lỗi cơ bản được xử lý, và có bằng chứng demo hoặc ảnh chụp trong báo cáo**. Không tính chức năng chỉ có nút giả (button không hoạt động) là hoàn thành.

---

## 14. Cấu trúc quyển báo cáo (kiểu niên luận)

**Trang đầu:** Bìa, nhận xét/phiếu đánh giá theo yêu cầu, lời cảm ơn (nếu cần), tóm tắt, mục lục, danh mục hình/bảng, danh mục từ viết tắt.

### Chương 1. Tổng quan

- Bối cảnh, vấn đề, lý do chọn đề tài.
- Mục tiêu, phạm vi, ý nghĩa thực tế, giới hạn dữ liệu mô phỏng.
- Giải thích rõ “ML phân loại bình luận” khác với “chỉ số yêu thích quy ước”.

### Chương 2. Cơ sở lý thuyết và công nghệ

- Bài toán sentiment classification, TF-IDF, Naive Bayes, Linear SVM, Logistic Regression.
- Accuracy, Precision, Recall, Macro F1, Confusion Matrix.
- FastAPI, React, Leaflet, Recharts, SQLite.

### Chương 3. Phân tích và thiết kế hệ thống

- Yêu cầu chức năng/phi chức năng, actors/use case.
- Sơ đồ kiến trúc, luồng dữ liệu, ERD, bảng và API.
- Flow mở map / gửi review / xem dashboard; công thức và ngưỡng score.
- Wireframe, cấu trúc trang và các trạng thái UI.

### Chương 4. Thực nghiệm và triển khai

- Nguồn dataset; EDA; kiểm tra nhãn, tiền xử lý, cách chia dữ liệu.
- Hyperparameter, so sánh 3 mô hình, kết quả, Confusion Matrix.
- Seed demo; ảnh minh họa 4 trang và ảnh luồng gửi đánh giá.
- Bảng test case và kết quả kiểm thử.

### Chương 5. Kết luận và hướng phát triển

- Những gì đã hoàn thành và chưa hoàn thành.
- Hạn chế: dữ liệu mô phỏng, độ tin cậy nhãn, thiên lệch sentiment, thiếu đánh giá thực, không có ABSA.
- Hướng phát triển: người dùng thật; xác thực review, quản trị; ABSA; mở rộng dữ liệu có quyền sử dụng; đánh giá hiệu quả ở môi trường thực.

**Hình/bảng bắt buộc nên có:** Sơ đồ kiến trúc, ERD, 2 sequence diagram, EDA nhãn, bảng so sánh mô hình, Confusion Matrix, map, chi tiết quán, form và kết quả ML, dashboard tổng quan.

---

## 15. Rủi ro và cách xử lý

| Rủi ro | Ảnh hưởng | Cách xử lý |
|---|---|---|
| Nhãn `0,1,2` chưa có định nghĩa chính thức trong dataset card | Dễ sai tên nhãn/đánh giá | Kiểm tra mẫu và ghi chú giới hạn; không tự suy diễn nhãn thứ ba |
| Dữ liệu quán/review giả định | Không chứng minh được độ yêu thích ngoài đời | Gắn nhãn demo trên UI, báo cáo, chart; không gắn cho quán thật |
| Model sai trên bình luận khen–chê pha trộn | Score sai lệch | Thêm test case minh họa và đánh giá lỗi theo lớp |
| Nguồn map tile chậm/không có Internet | Map trắng khi demo | Dự phòng ảnh chụp/clip demo; kiểm tra mạng trước khi trình diễn |
| 2 người/14 ngày | Chậm tích hợp | Khóa API ngày 1, tích hợp từ ngày 7, không thêm scope mới |
| User spam review | Score lệch | Validation, rate limit cơ bản, reset seed; giải thích là ứng dụng demo |
| Không có thời gian làm dashboard nâng cao | Thiếu chart | Ưu tiên donut + bar + line, bỏ phần phụ |
| Sai khác model training/runtime | Lỗi nạp joblib | Pin `requirements.txt`/versions, lưu pipeline trọn gói, test ngay sau export |

---

## 16. Các quyết định đã chốt và chưa chốt

### 16.1. Đã chốt

- **2 sinh viên; 14 ngày; 4 trang chính.**
- **Dùng dữ liệu khởi tạo mô phỏng**, không crawl Google Maps.
- 12 quán giả định, khoảng 120 review mô phỏng; dữ liệu có cờ `is_demo`.
- Dataset Hugging Face được dùng để **train sentiment**, tách riêng khỏi DB vận hành.
- Ba mô hình: **Naive Bayes, Linear SVM, Logistic Regression**; chọn một pipeline tốt nhất.
- Bản đồ **Leaflet**, marker 3 mức + xám khi ít review; chỉ số score tổng hợp từ sentiment.
- **React + FastAPI + SQLite + scikit-learn + Recharts**.
- Không đăng nhập, không ABSA và không crawl Google Maps ở MVP.

### 16.2. Cần quyết định/kiểm chứng trong ngày 1

1. **Ý nghĩa chính xác nhãn `0,1,2`** từ dataset gốc và cách đặt tên nhãn thứ ba.
2. Những trường hợp review được phép tính Score (ví dụ chỉ `status='visible'`).
3. Cách sinh 120 review đủ đa dạng, không trùng nhau và cân đối cho demo, nhưng **không gán cứng output ML**.
4. Giao diện ưu tiên desktop hay mobile trước (khuyến nghị desktop-first vì map + charts).
5. Bộ CSS/UI nhỏ, thống nhất tên endpoint và DTO trước khi làm song song.

---

## 17. Nguồn tham khảo

1. Dataset chính: [Vietnamese Restaurant Review Sentiment — Hugging Face](https://huggingface.co/datasets/pqthinh232/vietnamese-restaurant-review-sentiment-dataset).
2. Dữ liệu mở rộng *không nằm trong MVP*: [VLSP2018-ABSA-Restaurant — Hugging Face](https://huggingface.co/datasets/visolex/VLSP2018-ABSA-Restaurant).
3. [scikit-learn — Text feature extraction](https://scikit-learn.org/stable/modules/feature_extraction.html#text-feature-extraction).
4. [FastAPI Documentation](https://fastapi.tiangolo.com/).
5. [React Documentation](https://react.dev/).
6. [React Leaflet Documentation](https://react-leaflet.js.org/).
7. [Recharts](https://recharts.org/).
8. [OpenStreetMap Copyright and License](https://www.openstreetmap.org/copyright).

---

## 18. Tóm tắt một trang để nhóm triển khai

**Đề tài:** Website khám phá quán ăn bằng bản đồ và phân tích cảm xúc tiếng Việt.  
**Đầu vào train:** 32.713 review tiếng Việt có nhãn (kiểm chứng nhãn trước khi train).  
**Đầu vào demo:** 12 địa điểm giả định và ~120 bình luận nhóm tự tạo.  
**ML:** TF-IDF + Naive Bayes / Linear SVM / Logistic Regression → chọn best Macro F1 → export pipeline.  
**Khởi tạo:** Seed quán → batch predict review mô phỏng → lưu SQLite → tính score.  
**User flow:** Mở Map → Lọc/chọn quán → Xem chi tiết → Gửi review → ML predict → Lưu → Cập nhật map/dashboard.  
**Trang:** Khám phá, Chi tiết, Dashboard, Thực nghiệm ML.  
**Stack:** React + Leaflet + Recharts | FastAPI + SQLite | scikit-learn + joblib.  
**Nghiệm thu:** Có demo end-to-end, 3 mô hình được so sánh, dữ liệu/biểu đồ nhất quán và báo cáo nêu rõ giới hạn dữ liệu mô phỏng.

> **Thông điệp khi bảo vệ:** *Mô hình học máy phân tích cảm xúc của từng bình luận. Hệ thống sử dụng các dự đoán đã lưu để tính chỉ số yêu thích, hiển thị trên bản đồ và tổng hợp thành dashboard. Phiên bản hiện tại là bản minh họa học thuật với dữ liệu quán/đánh giá mô phỏng, chưa khẳng định chất lượng quán ăn thực tế.*
