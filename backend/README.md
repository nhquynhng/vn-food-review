# FoodInsight VN — FastAPI Backend

API đọc trực tiếp các folder kết quả Colab, dùng giao diện thực nghiệm hiện có
tại `/#/ml`. Mặc định tìm các checkpoint KNN và ANN trong
`../model/`, kể cả các folder lồng bên trong thư mục giải nén Google Drive.

```text
backend/
├── app/
│   ├── main.py                     # Khởi tạo FastAPI, lifespan và CORS
│   ├── config.py                   # Đọc .env, MODEL_DIR, DATABASE_URL, CORS_ORIGINS
│   ├── routers/
│   │   ├── models.py               # Danh sách, báo cáo, hình đánh giá và health
│   │   └── predict.py              # Endpoint POST /api/v1/predictions
│   ├── services/
│   │   ├── prediction_service.py   # Điều phối tiền xử lý & dự đoán
│   │   ├── registry.py             # Tìm checkpoint, đọc báo cáo, cache model
│   │   └── predictors.py           # Adapter nạp / dự đoán theo format
│   ├── schemas/
│   │   ├── model.py                # Schema metadata, metrics, evaluations
│   │   └── prediction.py           # Schema request / response dự đoán
│   ├── models/
│   │   ├── labels.json             # Danh sách nhãn (0, 1, 2)
│   │   ├── knn/                    # Khung lưu checkpoint KNN phục vụ web
│   │   ├── ann/                    # Khung lưu checkpoint ANN phục vụ web
│   │   └── README.md               # Chú thích chỗ đặt model.keras / tokenizer.pkl
│   ├── utils/
│   │   └── preprocessing.py        # Chuẩn hóa Unicode NFC & khoảng trắng review
│   └── database/
│       └── connection.py           # Kết nối SQLite (DATABASE_URL)
├── tests/
│   ├── test_api.py
│   └── test_predict.py
├── requirements.txt
├── requirements-dev.txt
├── .env
├── .env.example
└── ../model/                       # Checkpoint đã chọn; notebook/dataset ở ../ML/
```

## Chạy local

Từ thư mục `backend`, dùng Python 3.11–3.13 với môi trường ảo `.venv`:

```powershell
python -m venv .venv
./.venv/Scripts/python.exe -m pip install -r requirements-dev.txt
./.venv/Scripts/python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Trong terminal khác, từ thư mục `frontend`:

```powershell
npm install
npm run dev
```

Mở `http://localhost:5173/#/ml`. Vite chuyển tiếp `/api` tới backend port 8000.
Swagger: `http://127.0.0.1:8000/docs`.

`requirements.txt` ghim các phiên bản NumPy, SciPy, scikit-learn, joblib và
threadpoolctl đúng với các checkpoint đang giữ lại. Server vẫn cung cấp báo cáo khi
môi trường khác; phần dự đoán báo rõ phiên bản cần cài. Không tự cài package
hoặc chạy `predict.py` từ folder model. Model joblib chỉ nạp từ các artifact
đã train và đưa vào thư mục local này.

## API

| Method | Endpoint | Nội dung |
| --- | --- | --- |
| GET | `/api/v1/health` | Trạng thái và số checkpoint |
| GET | `/api/v1/models?family=knn` | Toàn bộ model hoặc lọc theo loại; đầy đủ chỉ số validation/test |
| GET | `/api/v1/models/{id}` | Confusion matrix, báo cáo từng nhãn, lịch sử loss, link hình |
| GET | `/api/v1/models/{id}/artifacts/{split}/{filename}` | Chỉ các PNG đánh giá được cho phép |
| POST | `/api/v1/predictions` | Chạy một hoặc nhiều checkpoint trên cùng danh sách review |

Ví dụ request prediction (lấy `model_ids` từ API danh sách model):

```json
{
  "model_ids": ["ketqua_knn3_20261127_143706"],
  "texts": ["Món ăn ngon, phục vụ nhiệt tình."]
}
```

Mỗi model trả nhãn, confidence, xác suất và thời gian prediction. Lỗi của một
model nằm trong trường `error` của kết quả đó để các model còn lại vẫn chạy.
Thời gian prediction trực tiếp không gồm thời gian nạp model lần đầu.

## Thêm model

1. Đặt folder checkpoint vào dưới thư mục `model/` ở gốc project hoặc trỏ `MODEL_DIR` sang thư mục
   model riêng. Mỗi folder cần tên duy nhất, `metadata.json`, `model.joblib` và các
   báo cáo `validation/`, `test/` như notebook xuất ra.
2. Metadata cần `model`, `labels`; nên có `config`, `dataset_rows`, `dependencies`,
   `validation_metrics`, `test_metrics`. `model` là tên loại thuật toán, ví dụ
   `knn`, `ann`, `nb`, `svm`, `lr`.
3. Khởi động lại backend để quét model mới. UI đọc danh sách động từ API.

Các pipeline scikit-learn dùng chung adapter mặc định `sklearn_joblib`; không
cần sửa route để thêm KNN/ANN/NB/LR/SVM. Nếu pipeline không có `predict_proba`,
API trả nhãn với confidence `null` và probabilities rỗng.
Với format khác như Keras (`model.keras` + `tokenizer.pkl` trong `app/models/`) hoặc PhoBERT,
thêm adapter có `predict(texts)` trả `Prediction`, đăng ký trong `PREDICTORS`, đặt trường
`format` tương ứng trong metadata và điều chỉnh kiểm tra file model trong registry.

Model được nạp khi dự đoán lần đầu, cache tối đa 4 model trong mỗi worker (cấu hình qua `MODEL_CACHE_SIZE`).
Báo cáo dùng JSON/CSV nên không phải nạp tất cả trọng số.

## Cấu hình và kiểm tra

```powershell
$env:MODEL_DIR = 'D:/duong-dan/model-artifacts'
$env:CORS_ORIGINS = 'http://localhost:5173,http://127.0.0.1:5173'
./.venv/Scripts/python.exe -m pytest tests -v
```

Khi frontend và API khác domain, đặt `VITE_API_BASE_URL` trong `frontend/.env`;
khi deploy cùng domain, reverse proxy `/api` tới FastAPI.

Tham khảo: [FastAPI lifespan](https://fastapi.tiangolo.com/advanced/events/),
[tương thích khi nạp model scikit-learn](https://scikit-learn.org/stable/model_persistence.html).
