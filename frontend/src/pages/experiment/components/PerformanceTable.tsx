import { decimal, percent, type ModelSummary, type Split } from "../../../lib/models";

const columns = [
  ["accuracy", "Accuracy"], ["f1_macro", "Macro F1"], ["precision_macro", "Precision"],
  ["recall_macro", "Recall"], ["auc_ovr_macro", "AUC"], ["mae", "MAE"], ["mse", "MSE"],
  ["rmse", "RMSE"], ["train_seconds", "Train (s)"], ["cumulative_train_seconds", "Train Σ (s)"],
  ["predict_seconds", "Predict (s)"], ["evaluation_seconds", "Eval (s)"],
];

export default function PerformanceTable({ models, split, selectedId, onSelect }: {
  models: ModelSummary[]; split: Split; selectedId: string; onSelect: (id: string) => void;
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
    <p className="model-caption">Bấm tên model để xem chi tiết. Eval đã bao gồm Predict. MAE/MSE/RMSE đo trên nhãn one-hot và xác suất.</p>
  </section>;
}
