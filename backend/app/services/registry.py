# Quét checkpoint, đọc báo cáo và quản lý bộ nhớ đệm mô hình cho router tách riêng.
import csv
import importlib.metadata
import json
import logging
import re
from collections import OrderedDict
from pathlib import Path
from threading import RLock

from app.schemas import Evaluation, HistoryPoint, Metrics, ModelDetail, ModelSummary
from app.services.predictors import PREDICTORS

logger = logging.getLogger(__name__)
ARTIFACTS = {"confusion_matrix.png", "per_label_scores.png"}
_RUN_STAMP_RE = re.compile(r"_(\d{8}_\d{6})$")


# Tách mã thời gian cuối tên thư mục để ghép các checkpoint cùng lượt huấn luyện.
def _run_stamp(folder_name: str) -> str | None:
    match = _RUN_STAMP_RE.search(folder_name)
    return match.group(1) if match else None


# Đọc JSON UTF-8, chấp nhận cả file có BOM.
def read_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8-sig"))


class ModelRegistry:
    """Đọc metadata khi khởi động; chỉ nạp trọng số khi có yêu cầu dự đoán."""
    # Quét metadata, tạo danh mục checkpoint và bỏ qua ID trùng.
    def __init__(self, root: Path, cache_size: int = 4):
        self.root = root.resolve()
        self.entries: dict[str, tuple[Path, dict, ModelSummary]] = {}
        self.issues: list[str] = []
        self.cache_size = cache_size
        self._cache: OrderedDict = OrderedDict()
        self._lock = RLock()
        for path in sorted(self.root.rglob("metadata.json")):
            if not path.resolve().is_relative_to(self.root):
                continue
            try:
                info = read_json(path)
                if not {"model", "labels"} <= info.keys():
                    continue
                model_id = path.parent.name
                if model_id in self.entries:
                    self.issues.append(f"Bỏ qua checkpoint trùng tên: {model_id}")
                    continue
                note = self._inference_note(path.parent, info)
                family = str(info["model"])
                config = info.get("config", info.get("selected_config", {}))
                description = ", ".join(f"{key}={value}" for key, value in config.items())
                summary = ModelSummary(
                    id=model_id, name=f"{family.upper()} · {description}" if description else family.upper(),
                    family=family, config=config, labels=info["labels"], dataset_rows=info.get("dataset_rows", {}),
                    validation_metrics=Metrics(**info.get("validation_metrics", {})),
                    test_metrics=Metrics(**info.get("test_metrics", {})),
                    inference_available=note is None, inference_note=note,
                )
                self.entries[model_id] = path.parent, info, summary
            except (ValueError, OSError, TypeError) as error:
                logger.warning("Cannot read checkpoint %s: %s", path, error)
                self.issues.append(f"Không đọc được metadata của {path.parent.name}")

    # Kiểm tra adapter, file checkpoint và phiên bản thư viện để biết mô hình có thể chạy hay không.
    @staticmethod
    def _inference_note(folder: Path, info: dict) -> str | None:
        if info.get("format", "sklearn_joblib") not in PREDICTORS:
            return "Format model chưa có adapter dự đoán."
        if not (folder / info.get("model_file", "model.joblib")).is_file():
            return "Checkpoint chưa có file model.joblib."
        mismatches = []
        for package, expected in info.get("dependencies", {}).items():
            try:
                actual = importlib.metadata.version(package)
            except importlib.metadata.PackageNotFoundError:
                actual = "chưa cài"
            if actual != expected:
                mismatches.append(f"{package}: cần {expected}, hiện tại {actual}")
        if mismatches:
            return "Cần cài đúng requirements.txt của model: " + "; ".join(mismatches)
        return None

    # Tra checkpoint theo ID và báo lỗi nếu không có.
    def get(self, model_id: str):
        if model_id not in self.entries:
            raise KeyError(model_id)
        return self.entries[model_id]

    # Trả thông tin tóm tắt của mọi checkpoint hoặc lọc theo nhóm thuật toán.
    def summaries(self, family: str | None = None) -> list[ModelSummary]:
        return [entry[2] for entry in self.entries.values() if family is None or entry[2].family == family]

    # Gom kết quả validation/test và ghép lịch sử huấn luyện của các checkpoint liên quan.
    def detail(self, model_id: str) -> ModelDetail:
        folder, info, summary = self.get(model_id)
        evaluations = {}
        for split in ("validation", "test"):
            report_dir = folder / split
            metrics = getattr(summary, f"{split}_metrics")
            if (report_dir / "metrics.json").is_file():
                metrics = Metrics(**read_json(report_dir / "metrics.json"))
            report = read_json(report_dir / "classification_report.json") if (report_dir / "classification_report.json").is_file() else {}
            matrix = None
            count = None
            csv_path = report_dir / "predictions.csv"
            if csv_path.is_file():
                matrix = [[0] * len(summary.labels) for _ in summary.labels]
                positions = {label: i for i, label in enumerate(summary.labels)}
                count = 0
                with csv_path.open(encoding="utf-8-sig", newline="") as handle:
                    for row in csv.DictReader(handle):
                        matrix[positions[int(row["label"])]][positions[int(row["prediction"])]] += 1
                        count += 1
            evaluations[split] = Evaluation(
                metrics=metrics, confusion_matrix=matrix, sample_count=count,
                per_label={str(label): report[str(label)] for label in summary.labels if str(label) in report},
                artifacts={name: f"/api/v1/models/{model_id}/artifacts/{split}/{name}"
                           for name in sorted(ARTIFACTS) if (report_dir / name).is_file()},
            )
        history = []
        if "epoch" in summary.config:
            base_config = {k: v for k, v in summary.config.items() if k != "epoch"}
            run_stamp = _run_stamp(folder.name)
            for other_id, (other_folder, other_info, other) in self.entries.items():
                if (
                    other_folder.parent == folder.parent
                    and other.family == summary.family
                    and {k: v for k, v in other.config.items() if k != "epoch"} == base_config
                    and (run_stamp is None or _run_stamp(other_folder.name) == run_stamp)
                ):
                    history.append(HistoryPoint(model_id=other_id, epoch=other.config["epoch"],
                                                train_loss=other_info.get("train_loss"), val_loss=other_info.get("val_loss"),
                                                validation_f1=other.validation_metrics.f1_macro))
        history.sort(key=lambda point: point.epoch)
        return ModelDetail(**summary.model_dump(), evaluations=evaluations, history=history)

    # Lấy đường dẫn ảnh đánh giá theo tên và tập dữ liệu được hỗ trợ.
    def artifact(self, model_id: str, split: str, filename: str) -> Path:
        folder, _, _ = self.get(model_id)
        if split not in {"validation", "test"} or filename not in ARTIFACTS:
            raise KeyError(filename)
        path = folder / split / filename
        if not path.is_file() or not path.resolve().is_relative_to(folder.resolve()):
            raise KeyError(filename)
        return path

    # Nạp mô hình khi cần, giữ model dùng gần đây và loại model ít dùng nhất khi cache đầy.
    def predictor(self, model_id: str):
        folder, info, summary = self.get(model_id)
        if not summary.inference_available:
            raise RuntimeError(summary.inference_note)
        with self._lock:
            if model_id in self._cache:
                self._cache.move_to_end(model_id)
                return self._cache[model_id]
            try:
                predictor = PREDICTORS[info.get("format", "sklearn_joblib")](folder, info.get("model_file", "model.joblib"))
            except Exception as error:
                logger.exception("Cannot load model %s", model_id)
                raise RuntimeError("Không nạp được model. Kiểm tra requirements.txt và log backend.") from error
            self._cache[model_id] = predictor
            if len(self._cache) > self.cache_size:
                self._cache.popitem(last=False)
            return predictor
