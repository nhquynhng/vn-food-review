// Hiển thị số mẫu theo tập train, validation và test từ báo cáo mô hình.
import Icon from "../../../components/Icon";
import type { ModelSummary } from "../../../lib/models";

export default function DatasetSummary({ model }: { model: ModelSummary }) {
  const rows = model.dataset_rows;
  const total = Object.values(rows).reduce((sum, count) => sum + count, 0);
  return <section className="dataset-strip card">
    <div><span className="dataset-icon"><Icon name="users" /></span><p><small>Tổng số mẫu</small><b>{total.toLocaleString("vi-VN")}</b></p></div>
    <div><p><small>Tập huấn luyện</small><b>{(rows.train ?? 0).toLocaleString("vi-VN")}</b></p></div>
    <div><p><small>Validation / test</small><b>{(rows.validation ?? 0).toLocaleString("vi-VN")} / {(rows.test ?? 0).toLocaleString("vi-VN")}</b></p></div>
    <div className="class-count"><p><small>Số lớp trong dataset</small><b>{model.labels.length}</b><span>Nhãn {model.labels.join(", ")}</span></p></div>
  </section>;
}
