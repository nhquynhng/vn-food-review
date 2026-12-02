// Hiển thị ma trận nhầm lẫn với hàng là nhãn thật và cột là nhãn dự đoán.
import { Fragment } from "react";
import { artifactUrl, decimal, type ModelDetail, type ModelSummary, type Split } from "../../../lib/models";

export default function ConfusionMatrix({ detail, models, split, selectedId, onSelect, loading, error }: {
  detail: ModelDetail | null; models: ModelSummary[]; split: Split; selectedId: string;
  onSelect: (id: string) => void; loading: boolean; error: string;
}) {
  const evaluation = detail?.evaluations[split];
  const matrix = evaluation?.confusion_matrix;
  const cmImageKey = Object.keys(evaluation?.artifacts ?? {}).find((k) => k.endsWith("confusion_matrix.png"));
  const cmImageUrl = cmImageKey ? evaluation?.artifacts[cmImageKey] : null;
  const cvFolds = detail?.cross_validation?.folds;
  const max = Math.max(1, ...(matrix?.flat() ?? []));
  return <section className="card matrix-card">
    <div className="card-title"><div><span className="section-kicker">CONFUSION MATRIX</span><h2>Chi tiết dự đoán theo lớp</h2></div>
      <select aria-label="Chọn mô hình" value={selectedId} onChange={(e) => onSelect(e.target.value)}>
        {models.map((model) => <option key={model.id} value={model.id}>{model.name}</option>)}
      </select></div>
    {loading ? <p role="status">Đang tải báo cáo…</p> : error ? <p role="alert">{error}</p> : !detail || (!matrix && !cmImageUrl) ? <p>Checkpoint chưa có dữ liệu confusion matrix.</p> : <>
      <p className="model-caption">
        {detail.id} · {evaluation?.sample_count ? `${evaluation.sample_count.toLocaleString("vi-VN")} review · ` : ""}{split}
        {split === "validation" && cvFolds ? ` · Dự đoán ngoài fold (${cvFolds}-fold)` : ""}
      </p>
      {cmImageUrl ? <img src={artifactUrl(cmImageUrl)} alt={`Confusion matrix ${detail.name} (${split})`} style={{ width: "100%", maxWidth: 460, borderRadius: 12, margin: "8px auto", display: "block" }} />
        : matrix ? <div className="matrix-layout"><div className="axis-y">Nhãn thực tế</div>
        <div className="matrix" style={{ gridTemplateColumns: `70px repeat(${detail.labels.length}, minmax(0, 1fr))` }}>
          <span />{detail.labels.map((label) => <b key={label}>Nhãn {label}</b>)}
          {matrix.map((row, i) => <Fragment key={i}><b>Nhãn {detail.labels[i]}</b>
            {row.map((value, j) => <i key={j} className={i === j ? "diag" : ""} style={{ opacity: 0.3 + 0.7 * value / max }}>{value}</i>)}
          </Fragment>)}
        </div><div className="axis-x">Nhãn dự đoán</div>
      </div> : null}
      <div className="table-wrap"><table><thead><tr><th>Nhãn</th><th>Precision</th><th>Recall</th><th>F1</th><th>Số mẫu</th></tr></thead>
        <tbody>{Object.entries(evaluation?.per_label ?? {}).map(([label, scores]) => <tr key={label}><td>Nhãn {label}</td><td>{decimal(scores.precision)}</td><td>{decimal(scores.recall)}</td><td>{decimal(scores["f1-score"])}</td><td>{scores.support}</td></tr>)}</tbody>
      </table></div>
      <div className="artifact-links">{Object.entries(evaluation?.artifacts ?? {}).map(([name, url]) => <a key={name} href={artifactUrl(url)} target="_blank" rel="noreferrer">{name}</a>)}</div>
    </>}
  </section>;
}
