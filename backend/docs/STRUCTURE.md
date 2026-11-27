# Cấu trúc backend

Giữ nguyên toàn bộ endpoint `/api/v1/...`, dữ liệu và các checkpoint `.joblib` trong thư mục `model/` ở gốc project; notebook và dataset nằm trong `ML/`. Thư mục `app/` đã được tổ chức theo cấu trúc chuẩn hóa:

```text
backend/
├── app/
│   ├── main.py                     # Khởi tạo FastAPI, lifespan và CORS
│   ├── config.py                   # Đọc .env, MODEL_DIR, DATABASE_URL, CORS_ORIGINS
│   ├── routers/
│   │   ├── models.py               # /health, /models, /models/{id}, artifacts
│   │   └── predict.py              # /predictions
│   ├── services/
│   │   ├── prediction_service.py   # Điều phối tiền xử lý và dự đoán
│   │   ├── registry.py             # Tìm checkpoint, đọc báo cáo, cache model
│   │   └── predictors.py           # Adapter nạp / dự đoán theo format
│   ├── schemas/
│   │   ├── model.py                # Schema danh mục & báo cáo đánh giá
│   │   └── prediction.py           # Schema request / response dự đoán
│   ├── models/
│   │   ├── labels.json             # Bảng ánh xạ nhãn (0, 1, 2)
│   │   ├── knn/                    # Khung lưu checkpoint KNN phục vụ website
│   │   ├── ann/                    # Khung lưu checkpoint ANN phục vụ website
│   │   └── README.md               # Hướng dẫn artifact (model.keras / tokenizer.pkl khi dùng Keras)
│   ├── utils/
│   │   └── preprocessing.py        # Chuẩn hóa văn bản tiếng Việt trước suy đoán
│   └── database/
│       └── connection.py           # Kết nối SQLite và khởi tạo bảng log dự đoán
├── tests/
│   ├── test_api.py                 # Kiểm thử API tổng thể
│   ├── test_predict.py             # Kiểm thử prediction, preprocessing, database
│   ├── unit/
│   └── integration/
├── scripts/
├── docs/
├── requirements.txt
├── requirements-dev.txt
├── .env
├── .env.example
├── .gitignore
└── README.md
```

## Thư mục ML và model ở gốc project

```text
ML/
├── ANN/train_ann_colab.ipynb
├── KNN/train_knn_colab.ipynb
├── KNN/archive/                    # ZIP tải về gốc
├── DT/                            # Giữ nguyên phần đã có
├── SVM/                           # Giữ nguyên phần đã có
├── dataset/
├── tests/
└── ANN_KNN.md

model/
├── ann/ketqua_ann64_epoch2_20261127_150527/
├── knn/ketqua_knn9_20261127_143706/
├── dt/                            # Giữ nguyên kết quả đã có
└── svm/                           # Giữ nguyên kết quả đã có
```

`MODEL_DIR` trong backend trỏ tới `../model` (đường dẫn tương đối tính từ thư mục backend). `backend/train-model` đã được xóa sau khi đối chiếu toàn bộ file bằng SHA256.
