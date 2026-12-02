// Vẽ biểu đồ cột để so sánh các chỉ số giữa mô hình.
import { percent, type ModelSummary, type Split } from "../../../lib/models";

export default function ComparisonChart({ models, split }: { models: ModelSummary[]; split: Split }) {
  return <section className="card compare-chart">
    <div className="card-title"><div><span className="section-kicker">TRỰC QUAN</span><h2>Accuracy & Macro F1</h2></div></div>
    <div className="grouped-bars">{models.map((model) => {
      const metrics = model[`${split}_metrics`];
      const label = model.family === "knn" ? `k=${model.config.k}` : `${model.config.hidden_units ?? model.family}/E${model.config.epoch ?? "—"}`;
      return <div key={model.id} title={model.name}><div className="bar-pair">
        <i style={{ height: `${(metrics.accuracy ?? 0) * 100}%` }} title={`Accuracy: ${percent(metrics.accuracy)}`} />
        <i style={{ height: `${(metrics.f1_macro ?? 0) * 100}%` }} title={`F1: ${percent(metrics.f1_macro)}`} />
      </div><span>{label}</span></div>;
    })}</div>
    <div className="bar-legend"><span><i />Accuracy</span><span><i />Macro F1</span></div>
    <p className="model-caption">Thang 0–100%. Mỗi cặp cột tương ứng một checkpoint.</p>
  </section>;
}
