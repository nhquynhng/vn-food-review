# Train model review trên Google Colab

Hai notebook độc lập có chú thích tiếng Việt, đọc CSV đã chia sẵn.

| Notebook | Cấu hình | Số lượt / epoch | Model được giữ |
| --- | --- | --- | --- |
| [KNN](KNN/train_knn_colab.ipynb) — 13 cell | `k = 3, 5, 7, 9, 11` | 1 lượt mỗi k | Cả 5 model |
| [ANN](ANN/train_ann_colab.ipynb) — 14 cell | Một lớp ẩn: `32, 64, 128, 256` neuron | 2 epoch mỗi cấu hình | Cả 8 snapshot, gồm epoch 1 và 2 |

Mỗi model được lưu **ngay trước khi đánh giá**, kể cả cấu hình đạt điểm thấp.
Mỗi checkpoint có đủ kết quả validation và test. Bạn tự chọn model sau khi xem
bảng điểm; notebook giữ nguyên tất cả model và các kết quả còn lại.
KNN không có epoch. ANN dùng `partial_fit` để tiếp tục trọng số qua từng epoch.
Cả hai chạy trên Colab CPU, không cần GPU.

## Cách chạy

1. Upload `train.csv`, `validation.csv`, `test.csv` từ [dataset/csv](dataset/csv)
   lên `My Drive/a-student/vn-food-review/dataset`.
2. Mở [Google Colab](https://colab.research.google.com/), chọn **File → Upload notebook**,
   upload notebook mới và chạy từ cell 1.
3. Cell 3: kết nối Drive, sửa `DATA_DIR` nếu CSV nằm nơi khác. Output mặc định:
   - KNN: `/content/drive/MyDrive/a-student/vn-food-review/knn/output`
   - ANN: `/content/drive/MyDrive/a-student/vn-food-review/ann/output`
4. Cell 2 chứa danh sách k / số neuron. **Cell 10 bắt đầu train** ở cả hai notebook;
   cần chạy xong cell 1–9 trước. Bản cũ dùng cell 7, nên hãy upload lại notebook mới.
5. Cell 11 hiển thị toàn bộ kết quả và lưu hình so sánh.
   ANN có thêm hình loss và F1 theo epoch ở cell 12.
6. Tự sửa `SELECTED_CHECKPOINT` tại cell 12 của KNN hoặc cell 13 của ANN, rồi chạy
   cell đó và cell cuối để nạp / kiểm tra model. Giá trị mặc định chỉ minh họa
   checkpoint đầu tiên, không tự chọn theo điểm số.

## Cấu trúc output

Thư mục từng model nằm **trực tiếp trong output**, tên gồm cấu hình và ngày giờ
bắt đầu lần chạy theo múi giờ Việt Nam (`YYYYMMDD_HHMMSS`):

```text
knn/output/
├── ketqua_knn3_20261127_143025/
├── ketqua_knn5_20261127_143025/
├── ketqua_knn7_20261127_143025/
├── ketqua_knn9_20261127_143025/
├── ketqua_knn11_20261127_143025/
└── tonghop_knn_20261127_143025/

ann/output/
├── ketqua_ann32_epoch1_20261127_143025/
├── ketqua_ann32_epoch2_20261127_143025/
├── ketqua_ann64_epoch1_20261127_143025/
├── ketqua_ann64_epoch2_20261127_143025/
├── ... (cả hai epoch cho 128 và 256 neuron)
└── tonghop_ann_20261127_143025/
```

Thư mục `tonghop_*` chứa `validation_results.csv`, `test_results.csv`,
`validation_comparison.png`, `test_comparison.png`; ANN có thêm
`training_loss.png`, `validation_f1.png`. Mỗi lần chạy tạo tên theo ngày giờ mới
để giữ lại kết quả cũ. Tên đã tồn tại sẽ báo lỗi để tránh ghi đè.

Mỗi thư mục model (`ketqua_knn3_*` hoặc `ketqua_ann32_epoch1_*`) có:

- `model.joblib`: pipeline TF-IDF + model tại đúng lượt / epoch đó.
- `predict.py`, `requirements.txt`: code inference và phiên bản thư viện tương ứng.
- `metadata.json`: cấu hình, mã nhãn, Python/thư viện, điểm validation/test, thời gian train và loss ANN.
  `evaluation_complete` chỉ chuyển thành `true` khi đã xuất xong cả hai tập đánh giá.
- Hai thư mục `validation/` và `test/`, mỗi thư mục chứa đầy đủ:
  `metrics.json`, `classification_report.json`, `per_label_metrics.csv`,
  `predictions.csv`, `errors.csv`, `confusion_matrix.png`, `per_label_scores.png`.

Bảng tổng hợp CSV được ghi sau **mỗi** lượt / epoch hoàn tất, có đường dẫn
`checkpoint` để tìm model tương ứng. ANN ghi cả `train_loss` và `val_loss`
tại từng epoch. Các hình từng checkpoint được lưu trong Drive; cell 11 hiển thị
hình so sánh tất cả checkpoint. Chạy lại cell 10 với cùng dấu thời gian sẽ báo
thư mục checkpoint đã tồn tại; chạy cell 3 trước để tạo dấu thời gian mới.

## Chỉ số và dữ liệu

Mỗi checkpoint được đánh giá riêng trên validation và test, gồm accuracy,
precision-macro, recall-macro, F1-macro, AUC, MAE, MSE và RMSE; báo cáo từng nhãn
có precision / recall / F1 / support. `predictions.csv` gồm nhãn thật, dự đoán,
`is_correct` và các cột xác suất; `errors.csv` chỉ chứa những review đoán sai.

| Trường | Cách tính | Chiều tốt hơn |
| --- | --- | --- |
| `auc_ovr_macro` | ROC AUC từng lớp so với phần còn lại, lấy trung bình đều từ xác suất | Cao hơn |
| `mae` | Trung bình sai số tuyệt đối giữa nhãn one-hot và xác suất trên mọi mẫu/lớp | Thấp hơn |
| `mse` | Trung bình bình phương sai số giữa nhãn one-hot và xác suất trên mọi mẫu/lớp | Thấp hơn |
| `rmse` | Căn bậc hai của trung bình bình phương sai số one-hot / xác suất trên mọi mẫu/lớp | Thấp hơn |

Nhãn `1` có vector đích `[0, 1, 0]`; MAE/MSE/RMSE so sánh vector này với
`[p_0, p_1, p_2]`, không coi mã nhãn là thang điểm có thứ tự.
`rmse = sqrt(mse)`; các chỉ số sai số càng gần 0 càng tốt.
AUC lưu `null` trong JSON / ô trống CSV nếu tập đánh giá thiếu một lớp.
Loss ANN là cross-entropy trên toàn bộ train/validation đo cuối epoch,
không cộng regularization. KNN không có training loss.

Mỗi lượt / epoch còn ghi các trường thời gian, **đơn vị giây**, trong bảng CSV
tổng hợp và `metrics.json` của validation/test:

| Trường | Khoảng thời gian đo |
| --- | --- |
| `train_seconds` | Chỉ lệnh `fit` của KNN hoặc một lệnh `partial_fit` tương ứng một epoch ANN |
| `cumulative_train_seconds` | Tổng thời gian train của cùng cấu hình đến checkpoint này; ANN epoch 2 cộng epoch 1 + 2 |
| `predict_seconds` | Dự đoán xác suất theo batch và chọn nhãn trên toàn bộ tập validation hoặc test tương ứng |
| `evaluation_seconds` | Dự đoán cộng tính các chỉ số tổng hợp trên tập tương ứng |

Thời gian đo bằng `perf_counter`. Các trường này tách riêng khỏi bước đọc CSV,
tạo TF-IDF, lưu model, xuất CSV/JSON và vẽ hình. `evaluation_seconds` đã bao gồm
`predict_seconds`. Hai trường thời gian train cũng có ngay trong `metadata.json`
khi lưu model, trước khi đánh giá. Giá trị thời gian được hiển thị trong bảng
điểm sau mỗi checkpoint để so sánh các cấu hình trong cùng môi trường chạy.

Giữ nguyên 26.170 mẫu train, 3.271 validation, 3.272 test. TF-IDF chỉ fit trên
cột `review` của train; `review_id` không dùng làm đặc trưng. Dùng validation
để chọn cấu hình, các bảng test giúp đối chiếu cuối. Nhãn giữ nguyên `0, 1, 2`
cho đến khi đối chiếu tên nhãn trong tài liệu nguồn.
Dataset có 91 nội dung review chung giữa train/validation, 108 giữa train/test,
21 giữa validation/test dù khác ID; điều này có thể làm điểm đánh giá lạc quan hơn.

## Dùng model trong website

Ví dụ chọn KNN: `SELECTED_CHECKPOINT = "ketqua_knn9_20261127_143025"`.
Ví dụ chọn ANN: `SELECTED_CHECKPOINT = "ketqua_ann64_epoch2_20261127_143025"`.
Lấy đúng tên folder đã có trong output hoặc cột `checkpoint` của bảng tổng hợp.

Copy `model.joblib`, `predict.py`, `requirements.txt`, `metadata.json` từ đúng
checkpoint đã chọn sang backend Python. Cài `python -m pip install -r requirements.txt`
với phiên bản Python phù hợp ghi trong metadata. Khi backend nằm cùng thư mục model:

```python
from pathlib import Path
from predict import ReviewClassifier

# Khởi tạo một lần khi backend bắt đầu; trong API chỉ gọi predict.
classifier = ReviewClassifier(Path(__file__).resolve().parent)
result = classifier.predict("Món ăn ngon, phục vụ nhiệt tình.")[0]
# {"label": ..., "confidence": ..., "probabilities": {"0": ..., "1": ..., "2": ...}}
```

Frontend gửi review tới API backend để lấy kết quả; notebook chưa tạo API.
`predict` nhận một chuỗi hoặc danh sách chuỗi và trả danh sách kết quả theo cùng
thứ tự. Confidence là điểm xác suất model đưa ra. Cell cuối kiểm tra gói đã chọn
dự đoán khớp nhãn / xác suất trong báo cáo checkpoint đó.

## Kiểm tra local

Cài thư viện trong cell 1, rồi chạy tại thư mục gốc project:

```powershell
python -m unittest discover -s ML/tests -v
```

Tham khảo: [ROC AUC đa lớp](https://scikit-learn.org/1.7/modules/model_evaluation.html#multi-class-case),
[MAE](https://scikit-learn.org/1.7/modules/generated/sklearn.metrics.mean_absolute_error.html),
[MSE](https://scikit-learn.org/1.7/modules/generated/sklearn.metrics.mean_squared_error.html),
[lưu model scikit-learn](https://scikit-learn.org/stable/model_persistence.html).
