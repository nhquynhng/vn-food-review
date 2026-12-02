// Hiển thị các quán được gợi ý với liên kết xem chi tiết hoặc mở bản đồ.
import Icon from "../../../components/Icon";
import type { PlaceItem } from "../../../lib/models";
import { matchingFoods } from "../recommendations";

export default function RecommendationResults({
  places,
  criteria,
  foodSelections,
  priority,
  random,
  onEdit,
  onDetail,
  onMap,
}: {
  places: PlaceItem[];
  criteria: string[];
  foodSelections: number[];
  priority: string;
  random: boolean;
  onEdit: () => void;
  onDetail: (id: number) => void;
  onMap: (id: number) => void;
}) {
  const [featured, ...alternatives] = places;
  return (
    <div className="smart-results">
      <section className="result-heading">
        <div>
          <span className="smart-kicker">
            <Icon name="sparkles" size={16} />
            Gợi ý thông minh
          </span>
          <h1>Gợi ý dành cho bạn</h1>
          <p>Các địa điểm phù hợp với lựa chọn của bạn.</p>
        </div>
        <button onClick={onEdit}>Chỉnh sửa lựa chọn</button>
      </section>
      <div className="selected-criteria">
        {criteria.map((item) => (
          <span key={item}>{item}</span>
        ))}
        <small>Ưu tiên {priority.toLowerCase()}</small>
      </div>
      {featured ? (
        <>
          <section className="featured-recommendation">
            <div className="featured-food-image">
              <img src={featured.image} alt="" />
              <span>
                <Icon name="sparkles" size={14} />
                {random ? "Lựa chọn bất ngờ" : "Gợi ý hàng đầu"}
              </span>
            </div>
            <div className="featured-content">
              <div className="featured-title">
                <div>
                  <h2>{featured.name}</h2>
                  <p>
                    <Icon name="pin" size={16} />
                    {featured.location}
                  </p>
                </div>
                <div className="love-score-result">
                  <small>Điểm yêu thích</small>
                  <b>
                    {featured.popularity_level === "insufficient" || !featured.reviews ? (
                      "—"
                    ) : (
                      <>
                        {featured.popularity_score ?? featured.positive}
                        <em>/100</em>
                      </>
                    )}
                  </b>
                </div>
              </div>
              <div className="featured-stats">
                <span>
                  <small>Mức giá</small>
                  <b>{featured.price || "Chưa có thông tin"}</b>
                </span>
                <span>
                  <small>Đánh giá</small>
                  <b className="rating-value">{featured.rating} ★</b>
                </span>
                <span>
                  <small>Lượt đánh giá</small>
                  <b>{featured.reviews.toLocaleString("vi-VN")}</b>
                </span>
              </div>
              {featured.reviews > 0 && (
                <div className="result-sentiment">
                  <div aria-hidden="true">
                    <i style={{ width: `${featured.positive}%` }} />
                    <i style={{ width: `${featured.neutral ?? 0}%` }} />
                    <i style={{ width: `${featured.negative ?? 0}%` }} />
                  </div>
                  <span>
                    <b className="green-text">{featured.positive}% tích cực</b>
                    {featured.neutral != null && <b>{featured.neutral}% trung lập</b>}
                    {featured.negative != null && <b>{featured.negative}% tiêu cực</b>}
                  </span>
                </div>
              )}
              <div className="explanation-panel">
                <h3>Vì sao quán này được gợi ý?</h3>
                <p>
                  {random
                    ? "Quán được chọn ngẫu nhiên trong các địa điểm phù hợp."
                    : "Quán phù hợp với tiêu chí đã chọn và dẫn đầu theo ưu tiên của bạn."}
                </p>
                {matchingFoods(featured, foodSelections).length > 0 && (
                  <div>
                    {matchingFoods(featured, foodSelections).map(({ label }) => (
                      <span key={label}>
                        <Icon name="check" size={15} />
                        {label}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="featured-actions">
                <button className="primary" onClick={() => onDetail(featured.id)}>
                  Xem chi tiết quán <Icon name="arrow" size={16} />
                </button>
                <button onClick={() => onMap(featured.id)}>
                  <Icon name="map" size={16} />
                  Xem trên bản đồ
                </button>
              </div>
            </div>
          </section>
          {alternatives.length > 0 && (
            <section className="alternative-section">
              <div className="alternative-heading">
                <h2>Các lựa chọn thay thế</h2>
              </div>
              <div className="alternative-grid">
                {alternatives.map((place) => (
                  <article className="alternative-card" key={place.id}>
                    <img src={place.image} alt="" loading="lazy" />
                    <div>
                      <h3>{place.name}</h3>
                      <p>
                        <Icon name="pin" size={14} />
                        {place.location}
                      </p>
                      <div className="alt-stats">
                        <span>{place.rating} ★</span>
                        <span>{place.reviews.toLocaleString("vi-VN")} đánh giá</span>
                        <span>{place.price}</span>
                      </div>
                      <footer>
                        <button onClick={() => onDetail(place.id)}>Xem chi tiết</button>
                        <button onClick={() => onMap(place.id)}>
                          <Icon name="map" size={14} />
                          Bản đồ
                        </button>
                      </footer>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </>
      ) : (
        <section className="empty-recommendation" role="status">
          <span>
            <Icon name="search" size={30} />
          </span>
          <h2>Chưa tìm thấy địa điểm phù hợp</h2>
          <p>Thử mở rộng khu vực, ngân sách hoặc bỏ bớt tiêu chí.</p>
        </section>
      )}
    </div>
  );
}
