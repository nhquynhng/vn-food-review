import type { PlaceItem } from "../../../lib/models";

export default function RankingChart({ topPlaces }: { topPlaces?: PlaceItem[] }) {
  const list = (topPlaces ?? []).slice(0, 5);
  return (
    <section className="card chart-card ranking-card">
      <div className="card-title">
        <div>
          <span className="section-kicker">XẾP HẠNG</span>
          <h2>Top quán theo điểm yêu thích</h2>
        </div>
      </div>
      <div className="horizontal-chart">
        {list.map((place) => {
          const score = Math.round(place.popularity_score ?? place.positive);
          return (
            <div key={place.id}>
              <span>{place.name}</span>
              <div>
                <i style={{ width: `${Math.min(100, Math.max(0, score))}%` }} />
                <b>{score}%</b>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
