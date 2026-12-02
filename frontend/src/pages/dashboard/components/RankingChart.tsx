// Hiển thị danh sách quán xếp theo điểm yêu thích.
import type { PlaceItem } from "../../../lib/models";
import Icon from "../../../components/Icon";

export default function RankingChart({
  topPlaces,
  onDetail,
}: {
  topPlaces?: PlaceItem[];
  onDetail: (id: number) => void;
}) {
  const list = (topPlaces ?? []).slice(0, 5);
  return (
    <section className="card chart-card ranking-card">
      <div className="card-title">
        <div>
          <span className="section-kicker">XẾP HẠNG</span>
          <h2>Top quán theo điểm yêu thích</h2>
        </div>
      </div>
      <div className="dashboard-ranking">
        {list.map((place, index) => {
          const score = Math.round(place.popularity_score ?? place.positive);
          return (
            <button type="button" key={place.id} onClick={() => onDetail(place.id)}>
              <span>{index + 1}</span>
              <img src={place.image} alt="" loading="lazy" />
              <span>
                <b>{place.name}</b>
                <small>
                  {place.location} · {place.reviews.toLocaleString("vi-VN")} đánh giá
                </small>
              </span>
              <strong>{score}/100</strong>
              <Icon name="arrow" size={16} />
            </button>
          );
        })}
      </div>
    </section>
  );
}
