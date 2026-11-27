import { useState } from "react";
import Icon from "../../../components/Icon";
import { demoReviews } from "../data/reviews";
import type { Review } from "../lib/reviews";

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
  const allReviews = [...submittedReviews, ...demoReviews];
  const filteredReviews = reviewFilter
    ? allReviews.filter((review) => review.stars === reviewFilter)
    : allReviews;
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
      </div>
      {visibleReviews.map((review, index) => (
        <article className="review" key={`${review.name}-${index}`}>
          <span className="review-avatar">{review.initials}</span>
          <div>
            <header>
              <b>{review.name}</b>
              <span>★ {review.stars}.0</span>
            </header>
            <small>{review.date}</small>
            <p>{review.content}</p>
          </div>
        </article>
      ))}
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
