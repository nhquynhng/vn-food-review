// Hiển thị số lượng đánh giá theo tháng để xem xu hướng.
import type { DashboardData } from "../../../lib/models";

export default function ReviewTrendChart({ timeline }: { timeline?: DashboardData["timeline"] }) {
  const points = timeline ?? [];
  const max = Math.max(1, ...points.map((p) => p.count));
  const coords = points.map((p, i) => ({
    x: points.length > 1 ? (i * 700) / (points.length - 1) : 350,
    y: 210 - (p.count / max) * 180,
    label: p.month.slice(5),
  }));
  const linePath = coords.length
    ? coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(" ")
    : "M0 190 L700 190";
  const areaPath = coords.length ? `${linePath} L${coords[coords.length - 1].x.toFixed(1)} 230 L${coords[0].x.toFixed(1)} 230 Z` : "";

  return (
    <section className="card chart-card line-card">
      <div className="card-title">
        <div>
          <span className="section-kicker">XU HƯỚNG</span>
          <h2>Lượng đánh giá theo thời gian</h2>
        </div>
        <span className="chart-note">
          <i />
          Lượt đánh giá
        </span>
      </div>
      <div className="line-chart">
        <div className="y-labels">
          <span>{max}</span>
          <span>{Math.round(max * 0.75)}</span>
          <span>{Math.round(max * 0.5)}</span>
          <span>{Math.round(max * 0.25)}</span>
          <span>0</span>
        </div>
        <svg viewBox="0 0 700 230" preserveAspectRatio="none">
          <defs>
            <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0EA5E9" stopOpacity=".3" />
              <stop offset="1" stopColor="#0EA5E9" stopOpacity="0" />
            </linearGradient>
          </defs>
          {areaPath && <path className="area" d={areaPath} />}
          <path className="line" d={linePath} />
        </svg>
        <div className="x-labels">
          {coords.map((c, i) => (
            <span key={i}>T{c.label}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
