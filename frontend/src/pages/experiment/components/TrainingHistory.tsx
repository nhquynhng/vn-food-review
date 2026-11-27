import { decimal, type ModelDetail } from "../../../lib/models";

export default function TrainingHistory({ detail }: { detail: ModelDetail | null }) {
  const history = detail?.history ?? [];
  const values = history.flatMap((point) => [point.train_loss, point.val_loss]).filter((v): v is number => v != null);
  const max = Math.max(0.01, ...values) * 1.1;
  const points = (key: "train_loss" | "val_loss") => history.filter((p) => p[key] != null).map((p, i) => `${40 + i * 300 / Math.max(1, history.length - 1)},${165 - p[key]! / max * 140}`).join(" ");
  return <section className="card compare-chart training-history"><div className="card-title"><div><span className="section-kicker">QUÁ TRÌNH HỌC</span><h2>Train & validation loss</h2></div></div>
    {!history.length || !values.length ? <p className="model-caption">Chọn một checkpoint ANN để xem loss của cả hai epoch.</p> : <>
      <svg viewBox="0 0 380 205" role="img" aria-label="Train loss và validation loss theo epoch">
        <line x1="40" y1="165" x2="350" y2="165" stroke="#ccdce4" /><line x1="40" y1="20" x2="40" y2="165" stroke="#ccdce4" />
        <text x="3" y="25">{decimal(max, 2)}</text><text x="14" y="165">0</text>
        <polyline points={points("train_loss")} fill="none" stroke="#0ea5e9" strokeWidth="3" /><polyline points={points("val_loss")} fill="none" stroke="#f44336" strokeWidth="3" />
        {history.map((point, i) => <text key={point.model_id} x={40 + i * 300 / Math.max(1, history.length - 1)} y="190" textAnchor="middle">Epoch {point.epoch}</text>)}
      </svg><div className="bar-legend"><span><i />Train</span><span><i />Validation</span></div>
      <p className="model-caption">Cross-entropy cuối mỗi epoch, cùng cấu hình {detail?.config.hidden_units} neuron.</p>
    </>}
  </section>;
}
