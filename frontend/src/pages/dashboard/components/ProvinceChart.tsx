// So sánh điểm sao trung bình giữa các tỉnh/thành.
import type { DashboardData } from "../../../lib/models";

export default function ProvinceChart({ provinces }: { provinces?: DashboardData["provinces"] }) {
  const list = provinces ?? [];
  return (
    <section className="card chart-card province-card">
      <div className="card-title">
        <div>
          <span className="section-kicker">KHU VỰC</span>
          <h2 id="province-chart-title">Điểm trung bình theo tỉnh thành</h2>
        </div>
      </div>
      <ul className="province-chart" tabIndex={list.length ? 0 : undefined} aria-labelledby="province-chart-title">
        {list.map((prov) => (
          <li key={prov.name}>
            <span>{prov.name}</span>
            <span className="province-track" aria-hidden="true">
              <i style={{ width: `${Math.min(100, Math.max(0, (prov.avg_rating / 5) * 100))}%` }} />
            </span>
            <b>{prov.avg_rating.toFixed(1)}</b>
          </li>
        ))}
      </ul>
    </section>
  );
}
