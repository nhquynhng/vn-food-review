// Hiển thị ảnh bìa, tên và tóm tắt đánh giá ở đầu trang chi tiết.
import Icon from "../../../components/Icon";
import Badge from "../../../components/Badge";
import type { PlaceItem } from "../../../lib/models";

export default function PlaceHero({
  place,
  reviewCount,
}: {
  place: PlaceItem;
  reviewCount: number;
}) {
  const hasCover = Boolean(place.image && place.image !== "/favicon.png");
  const usesThumbnail = place.image.startsWith("/images/food/");
  return (
    <section className={`detail-hero card${usesThumbnail ? " detail-hero-thumbnail" : ""}`}>
      {hasCover && <img src={place.image} alt={`Ảnh minh họa ${place.name}`} />}
      <div className="detail-overlay">
        <Badge sentiment={place.sentiment} />
        <h1>{place.name}</h1>
        <p>
          <Icon name="pin" size={18} />
          {place.location}
        </p>
        <div>
          <strong>{place.rating}</strong>
          <span className="stars">★★★★★</span>
          <small>{reviewCount.toLocaleString("vi-VN")} đánh giá</small>
        </div>
      </div>
    </section>
  );
}
