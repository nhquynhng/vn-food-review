// Hiển thị thẻ quán với ảnh, thông tin nổi bật và thao tác mở chi tiết.
import Icon from "../../../components/Icon";
import Badge from "../../../components/Badge";
import { places } from "../../../data/places";

export default function PlaceCard({
  place,
  onDetail,
}: {
  place: (typeof places)[number];
  onDetail: () => void;
}) {
  return (
    <article className="place-card card focus-within:ring-2 focus-within:ring-river/50">
      <div className="place-image">
        <img src={place.image} alt="" />
        <Badge sentiment={place.sentiment} />
      </div>
      <div className="place-body">
        <h3>{place.name}</h3>
        <p>
          <Icon name="pin" size={15} />
          {place.location}
        </p>
        <div className="place-stats">
          <span>
            <b>
              <Icon name="star" size={15} />
              {place.rating}
            </b>
            <small>{place.reviews.toLocaleString("vi-VN")} đánh giá</small>
          </span>
          <span>
            <b className="green-text">{place.positive}%</b>
            <small>Tích cực</small>
          </span>
        </div>
        <button onClick={onDetail}>
          Xem chi tiết <Icon name="arrow" size={17} />
        </button>
      </div>
    </article>
  );
}
