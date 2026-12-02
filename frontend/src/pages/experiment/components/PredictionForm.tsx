// Nhập review để thử mô hình đang chọn và xem nhãn, xác suất, thời gian.
import { useState, type FormEvent } from "react";
import { api, percent, type ModelSummary, type PredictionResult } from "../../../lib/models";

const sentimentNames = ["Tiêu cực", "Tích cực", "Trung lập"] as const;

export default function PredictionForm({ model }: { model: ModelSummary }) {
  const [text, setText] = useState("");
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  // Gửi văn bản và ID mô hình đến API predictions rồi cập nhật kết quả hoặc lỗi.
  async function submit(event: FormEvent) {
    event.preventDefault(); setLoading(true); setError(""); setResult(null);
    try {
      const response = await api<{ results: PredictionResult[] }>("/predictions", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model_ids: [model.id], texts: [text] }),
      });
      const prediction = response.results[0];
      if (prediction.error) throw new Error(prediction.error);
      setResult(prediction);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Không gửi được review."); }
    finally { setLoading(false); }
  }
  return <section className="card prediction-card"><div className="card-title"><div><span className="section-kicker">THỬ MODEL</span><h2>Phân loại review mới</h2></div></div>
    <p className="model-caption">Model đang chọn: {model.name}</p>
    {!model.inference_available && <p role="status" className="model-caption">{model.inference_note}</p>}
    <form onSubmit={submit}><label htmlFor="model-review">Nội dung review</label>
      <textarea id="model-review" value={text} onChange={(e) => setText(e.target.value)} maxLength={5000} required rows={3} placeholder="Nhập cảm nhận về món ăn hoặc quán ăn…" />
      <button type="submit" className="primary-button" disabled={loading || !text.trim() || !model.inference_available}>{loading ? "Đang dự đoán…" : "Phân loại review"}</button></form>
    {error && <p role="alert">{error}</p>}
    {result?.predictions.map((prediction, i) => (
      <p key={i} role="status" className="prediction-result">
        <strong>{prediction.sentiment ?? sentimentNames[prediction.label] ?? "Không xác định"}</strong>
        {` · Điểm xác suất ${percent(prediction.confidence)} · ${result.prediction_seconds.toFixed(3)} giây`}
      </p>
    ))}
  </section>;
}
