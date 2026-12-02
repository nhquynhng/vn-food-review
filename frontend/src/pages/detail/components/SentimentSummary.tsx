// Hiển thị tỷ lệ cảm xúc và mức yêu thích tổng hợp của quán.
import type { PlaceItem } from "../../../lib/models";

export default function SentimentSummary({ place }: { place: PlaceItem }) {
  const neutral = place.neutral ?? Math.round((100 - place.positive) * 0.75);
  const negative = place.negative ?? Math.max(0, 100 - place.positive - neutral);
  return (
    <section className="card sentiment-card">
      <div className="card-title">
        <div>
          <span className="section-kicker">PHÂN TÍCH CẢM XÚC</span>
          <h2>Khách hàng cảm thấy thế nào?</h2>
        </div>
      </div>
      <div className="sentiment-visual">
        <div
          className="donut"
          style={{
            background: `conic-gradient(#22c55e 0 ${place.positive}%, #ffc928 ${place.positive}% ${place.positive + neutral}%, #f44336 0)`,
          }}
        >
          <div>
            <b>{place.reviews.toLocaleString("vi-VN")}</b>
            <small>đánh giá</small>
          </div>
        </div>
        <div className="sentiment-legend">
          <span>
            <i className="green" />
            Tích cực <b>{place.positive}%</b>
          </span>
          <span>
            <i className="yellow" />
            Trung lập <b>{neutral}%</b>
          </span>
          <span>
            <i className="red" />
            Tiêu cực <b>{negative}%</b>
          </span>
        </div>
      </div>
    </section>
  );
}
