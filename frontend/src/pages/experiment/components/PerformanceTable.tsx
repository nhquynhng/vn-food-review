// So sánh các chỉ số mô hình theo tập dữ liệu đã chọn.
import { decimal, percent, type ModelSummary, type Split } from "../../../lib/models";

const columns = [
  ["accuracy", "Accuracy"], ["f1_macro", "Macro F1"], ["precision_macro", "Precision"],
  ["recall_macro", "Recall"], ["auc_ovr_macro", "AUC"], ["mae", "MAE"], ["mse", "MSE"],
  ["rmse", "RMSE"], ["train_seconds", "Train (s)"], ["cumulative_train_seconds", "Train Σ (s)"],
  ["predict_seconds", "Predict (s)"],
];

export default function PerformanceTable({ models, split, selectedId, onSelect, showDetails, onToggleDetails }: {
  models: ModelSummary[]; split: Split; selectedId: string; onSelect: (id: string) => void;
  showDetails?: boolean; onToggleDetails?: () => void;
}) {
  return <section className="card performance-table">
    <div className="card-title"><div><span className="section-kicker">SO SÁNH HIỆU NĂNG</span>
      <h2>Kết quả {split === "test" ? "kiểm thử" : "validation"} — {models.length} checkpoint</h2></div>
      <span className="sim-badge actual-results">Kết quả train thực tế</span></div>
    <div className="table-wrap"><table>
      <thead><tr><th>Mô hình / cấu hình</th>{columns.map(([key, label]) => <th key={key}>{label}</th>)}</tr></thead>
      <tbody>{models.map((model) => <tr key={model.id} className={model.id === selectedId ? "best" : ""}>
        <td><button type="button" className="model-select-button" aria-pressed={model.id === selectedId} onClick={() => onSelect(model.id)} title={model.id}>
          <span className={`model-dot ${model.family}`} />{model.name}</button></td>
        {columns.map(([key]) => <td key={key}>{["accuracy", "f1_macro", "precision_macro", "recall_macro"].includes(key)
          ? percent(model[`${split}_metrics`][key]) : decimal(model[`${split}_metrics`][key])}</td>)}
      </tr>)}</tbody>
    </table></div>
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12, marginTop: 10 }}>
      <p className="model-caption" style={{ margin: 0 }}>Bấm tên model để xem chi tiết. MAE/MSE/RMSE đo trên nhãn one-hot và xác suất.</p>
      {onToggleDetails && (
        <button
          type="button"
          onClick={onToggleDetails}
          style={{ border: "1px solid #dce7eb", background: "#fff", borderRadius: 9, padding: "7px 14px", fontSize: 13, fontWeight: 600, cursor: "pointer", color: "#0f172a" }}
        >
          {showDetails ? "Ẩn chi tiết (Trực quan & Confusion Matrix)" : "Xem chi tiết (Trực quan & Confusion Matrix)"}
        </button>
      )}
    </div>
  </section>;
}
