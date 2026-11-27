import type { DashboardData } from "../../../lib/models";

export default function ProvinceChart({ provinces }: { provinces?: DashboardData["provinces"] }) {
  const list = provinces ?? [];
  return (
    <section className="card chart-card province-card">
      <div className="card-title">
        <div>
          <span className="section-kicker">KHU VỰC</span>
          <h2>Điểm trung bình theo tỉnh thành</h2>
        </div>
      </div>
      <div className="vertical-chart">
        {list.map((prov) => (
          <div key={prov.name}>
            <b>{prov.avg_rating.toFixed(1)}</b>
            <i style={{ height: `${Math.min(100, Math.round((prov.avg_rating / 5) * 100))}%` }} />
            <span>{prov.name}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
