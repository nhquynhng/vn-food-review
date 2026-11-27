import Icon from "../../../components/Icon";
import Badge from "../../../components/Badge";
import { places } from "../../../data/places";
import { images } from "../../../data/places";

export default function PlaceHero({
  place,
  reviewCount,
}: {
  place: (typeof places)[number];
  reviewCount: number;
}) {
  return (
    <section className="detail-hero card">
      <img src={place.id === 1 ? images.hero : place.image} alt={place.name} />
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
