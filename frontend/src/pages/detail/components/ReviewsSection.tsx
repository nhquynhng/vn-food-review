// Hiển thị đánh giá của quán và lọc danh sách theo số sao hoặc cảm xúc.
import { useState } from "react";
import Badge from "../../../components/Badge";
import Icon from "../../../components/Icon";
import type { Review } from "../lib/reviews";

const reviewSentiments = ["Tích cực", "Trung lập", "Tiêu cực"] as const;

export default function ReviewsSection({
  submittedReviews,
  reviewFilter,
  setReviewFilter,
}: {
  submittedReviews: Review[];
  reviewFilter: number;
  setReviewFilter: (value: number) => void;
}) {
  const [showMoreReviews, setShowMoreReviews] = useState(false);
  const [sentimentFilter, setSentimentFilter] = useState("Tất cả");
  const allReviews = submittedReviews;
  const filteredReviews = allReviews.filter(
    (review) =>
      (!reviewFilter || review.stars === reviewFilter) &&
      (sentimentFilter === "Tất cả" || review.sentiment === sentimentFilter),
  );
  const visibleReviews = filteredReviews.slice(0, showMoreReviews ? filteredReviews.length : 5);
  return (
    <section className="card reviews-card">
      <div className="card-title">
        <h2 className="detail-section-title">Cảm nhận từ thực khách</h2>
        <span className="review-count">{filteredReviews.length} đánh giá</span>
      </div>
      <div className="review-filters">
        <button
          className={reviewFilter === 0 ? "active" : ""}
          onClick={() => {
            setReviewFilter(0);
            setSentimentFilter("Tất cả");
            setShowMoreReviews(false);
          }}
        >
          Tất cả
        </button>
        {[5, 4, 3, 2, 1].map((value) => (
          <button
            key={value}
            className={reviewFilter === value ? "active" : ""}
            onClick={() => {
              setReviewFilter(value);
              setShowMoreReviews(false);
            }}
          >
            {value} <span>★</span>
          </button>
        ))}
        {reviewSentiments.map((label) => (
          <button
            key={label}
            className={sentimentFilter === label ? "active" : ""}
            onClick={() => {
              setSentimentFilter((prev) => (prev === label ? "Tất cả" : label));
              setShowMoreReviews(false);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {visibleReviews.map((review, index) => {
        const sentiment = reviewSentiments.find((label) => label === review.sentiment);

        return (
          <article className="review" key={`${review.name}-${index}`}>
            <span className="review-avatar">{review.initials}</span>
            <div>
              <header>
                <b>{review.name}</b>
                <span className="review-stars">★ {review.stars}.0</span>
                {sentiment && <Badge sentiment={sentiment} />}
              </header>
              <small>{review.date}</small>
              <p>{review.content}</p>
            </div>
          </article>
        );
      })}
      {!visibleReviews.length && (
        <div className="reviews-empty">Chưa có đánh giá {reviewFilter} sao.</div>
      )}
      {filteredReviews.length > 5 && (
        <button className="more-reviews" onClick={() => setShowMoreReviews(!showMoreReviews)}>
          {showMoreReviews
            ? "Thu gọn đánh giá"
            : `Xem thêm đánh giá (${filteredReviews.length - 5})`}{" "}
          <Icon name={showMoreReviews ? "chevron" : "arrow"} size={15} />
        </button>
      )}
    </section>
  );
}
