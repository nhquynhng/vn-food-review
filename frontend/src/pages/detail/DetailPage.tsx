import { useState } from "react";
import { places } from "../../data/places";
import { readReviews, type Review } from "./lib/reviews";
import PlaceHero from "./components/PlaceHero";
import PlaceInfo from "./components/PlaceInfo";
import LocationMap from "./components/LocationMap";
import SentimentSummary from "./components/SentimentSummary";
import ReviewsSection from "./components/ReviewsSection";
import ReviewForm from "./components/ReviewForm";

export default function DetailPage({
  back,
  focusReview,
  place,
}: {
  back: () => void;
  focusReview: boolean;
  place: (typeof places)[number];
}) {
  const [submittedReviews, setSubmittedReviews] = useState(() => readReviews(place.id));
  const [reviewFilter, setReviewFilter] = useState(0);

  function addReview(review: Review): string {
    const next = [review, ...submittedReviews];
    setSubmittedReviews(next);
    setReviewFilter(0);
    try {
      localStorage.setItem(`foodinsight-reviews-${place.id}`, JSON.stringify(next));
      return "Đã gửi đánh giá demo. Cảm ơn bạn đã chia sẻ!";
    } catch {
      return "Đã gửi đánh giá cho phiên hiện tại. Trình duyệt không cho phép lưu trên thiết bị.";
    }
  }
  return (
    <main className="page-shell inner-page">
      <button className="detail-back" onClick={back} aria-label="Trở về trang khám phá">
        <span>←</span>
        <span>
          <small>Trở về</small>Trang khám phá
        </span>
      </button>
      <PlaceHero place={place} reviewCount={place.reviews + submittedReviews.length} />
      <div className="detail-grid">
        <div className="detail-main">
          <PlaceInfo place={place} />
          <LocationMap place={place} />
          <SentimentSummary place={place} />
        </div>
        <div className="detail-side">
          <ReviewsSection
            submittedReviews={submittedReviews}
            reviewFilter={reviewFilter}
            setReviewFilter={setReviewFilter}
          />
          <ReviewForm focusReview={focusReview} onSubmit={addReview} />
        </div>
      </div>
    </main>
  );
}
