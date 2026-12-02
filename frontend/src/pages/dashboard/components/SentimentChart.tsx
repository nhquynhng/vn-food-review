// Biểu diễn số lượng và tỷ lệ đánh giá theo từng nhãn cảm xúc.
import type { DashboardData } from "../../../lib/models";

export default function SentimentChart({
  sentiment,
  totalReviews,
}: {
  sentiment?: DashboardData["sentiment"];
  totalReviews?: number;
}) {
  const pos = sentiment?.positive_pct ?? 55;
  const neu = sentiment?.neutral_pct ?? 25;
  const neg = sentiment?.negative_pct ?? 20;
  const total = totalReviews ?? (sentiment ? sentiment.positive + sentiment.neutral + sentiment.negative : 0);

  return (
    <section className="card chart-card donut-chart-card">
      <div className="card-title">
        <div>
          <span className="section-kicker">CẢM XÚC</span>
          <h2>Phân bố đánh giá</h2>
        </div>
      </div>
      <div
        className="big-donut"
        style={{
          background: `conic-gradient(#22c55e 0 ${pos}%, #ffc928 ${pos}% ${pos + neu}%, #f44336 0)`,
        }}
      >
        <div>
          <b>{total.toLocaleString("vi-VN")}</b>
          <small>Tổng đánh giá</small>
        </div>
      </div>
      <div className="chart-legend">
        <span>
          <i className="green" />
          Tích cực <b>{pos}%</b>
        </span>
        <span>
          <i className="yellow" />
          Trung lập <b>{neu}%</b>
        </span>
        <span>
          <i className="red" />
          Tiêu cực <b>{neg}%</b>
        </span>
      </div>
    </section>
  );
}
