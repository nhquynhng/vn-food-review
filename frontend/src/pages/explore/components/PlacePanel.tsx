import { useState } from "react";
import Icon from "../../../components/Icon";
import Badge from "../../../components/Badge";
import { places } from "../../../data/places";

export default function PlacePanel({
  place,
  onDetail,
  onWriteReview,
}: {
  place: (typeof places)[number];
  onDetail: () => void;
  onWriteReview: () => void;
}) {
  const [saved, setSaved] = useState(false);
  return (
    <aside className="place-panel card">
      <div className="panel-image">
        <img src={place.image} alt={place.name} />
        <Badge sentiment={place.sentiment} />
        <button
          className="heart grid place-items-center"
          onClick={() => setSaved(!saved)}
          aria-pressed={saved}
          aria-label={saved ? "Bỏ lưu địa điểm" : "Lưu địa điểm"}
        >
          {saved ? "♥" : "♡"}
        </button>
      </div>
      <div className="panel-content">
        <p className="eyebrow">Địa điểm nổi bật</p>
        <h2>{place.name}</h2>
        <p className="address">
          <Icon name="pin" size={17} />
          {place.location}
        </p>
        <div className="rating-row">
          <strong>{place.rating}</strong>
          <div>
            <span className="stars">★★★★★</span>
            <small>{place.reviews.toLocaleString("vi-VN")} đánh giá</small>
          </div>
        </div>
        <div className="positive-meter">
          <div>
            <span>Phản hồi tích cực</span>
            <b>{place.positive}%</b>
          </div>
          <div className="meter">
            <i style={{ width: `${place.positive}%` }} />
          </div>
        </div>
        <div className="mini-reviews">
          <h3>Khách ghé quán nói gì?</h3>
          <blockquote>
            “Nước dùng đậm đà, rau tươi và không gian ven sông rất dễ chịu.”
            <footer>— Minh Anh</footer>
          </blockquote>
          <blockquote>
            “Phục vụ nhanh, phần ăn đầy đặn. Sẽ quay lại cùng gia đình.”
            <footer>— Thanh Tùng</footer>
          </blockquote>
        </div>
        <button className="primary wide" onClick={onDetail}>
          Xem chi tiết <Icon name="arrow" size={18} />
        </button>
        <button className="text-button" onClick={onWriteReview}>
          Viết đánh giá <Icon name="arrow" size={14} />
        </button>
      </div>
    </aside>
  );
}
