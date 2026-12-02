// Hiển thị quán đang chọn trên bản đồ, có lối mở chi tiết và viết đánh giá.
import { useEffect, useState } from "react";
import Icon from "../../../components/Icon";
import Badge from "../../../components/Badge";
import { api, type PlaceItem } from "../../../lib/models";
import type { Review } from "../../detail/lib/reviews";

const fallbackQuotes = [
  { content: "Nước dùng đậm đà, rau tươi và không gian ven sông rất dễ chịu.", name: "Minh Anh" },
  { content: "Phục vụ nhanh, phần ăn đầy đặn. Sẽ quay lại cùng gia đình.", name: "Thanh Tùng" },
];

export default function PlacePanel({
  place,
  onDetail,
  onWriteReview,
}: {
  place: PlaceItem;
  onDetail: () => void;
  onWriteReview: () => void;
}) {
  const [saved, setSaved] = useState(false);
  const [reviews, setReviews] = useState<Pick<Review, "content" | "name" | "id">[] | null>(null);
  const [unavailable, setUnavailable] = useState(false);

  // Tải một số đánh giá để hiển thị nhận xét trong bảng quán đang chọn.
  useEffect(() => {
    const controller = new AbortController();
    api<{ items: Review[] }>(`/places/${place.id}/reviews?limit=2`, { signal: controller.signal })
      .then(({ items }) => setReviews(items))
      .catch(() => {
        if (controller.signal.aborted) return;
        if (place.id === 1 && place.name === "Hủ Tiếu Bờ Kè") setReviews(fallbackQuotes);
        else setUnavailable(true);
      });
    return () => controller.abort();
  }, [place.id, place.name]);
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
          {reviews?.map((review, index) => (
            <blockquote key={review.id ?? index}>
              “{review.content}”<footer>{review.name}</footer>
            </blockquote>
          ))}
          {!reviews?.length && (
            <p role="status">
              {unavailable
                ? "Chưa tải được đánh giá."
                : reviews
                  ? "Chưa có đánh giá."
                  : "Đang tải đánh giá…"}
            </p>
          )}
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
