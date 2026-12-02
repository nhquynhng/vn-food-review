// Điều phối phần thông tin quán, thực đơn, bản đồ và đánh giá.
import { useEffect, useState } from "react";
import { api, type MenuItem, type PlaceItem } from "../../lib/models";
import { demoReviews } from "./data/reviews";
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
  place: initialPlace,
  onReviewCreated,
}: {
  back: () => void;
  focusReview: boolean;
  place: PlaceItem;
  onReviewCreated?: () => void;
}) {
  const [place, setPlace] = useState<PlaceItem>(initialPlace);
  const [menu, setMenu] = useState<MenuItem[] | null>(null);
  const [reviews, setReviews] = useState<Review[]>(() => [...readReviews(initialPlace.id), ...demoReviews]);
  const [reviewFilter, setReviewFilter] = useState(0);

  useEffect(() => {
    setPlace(initialPlace);
  }, [initialPlace]);

  // Tải dữ liệu theo ID quán và hủy request nếu trang đổi trước khi tải xong.
  useEffect(() => {
    const controller = new AbortController();
    api<{ place: PlaceItem; reviews: Review[]; menu: MenuItem[] }>(`/places/${initialPlace.id}`, {
      signal: controller.signal,
    })
      .then((data) => {
        setPlace(data.place);
        setReviews(data.reviews);
        setMenu(data.menu);
      })
      .catch(() => {
        // Giữ fallback nếu backend chưa chạy
      });
    return () => controller.abort();
  }, [initialPlace.id]);

  // Gửi review lên API và cập nhật thống kê quán. Khi gọi API lỗi, dùng bản lưu demo ở trình duyệt.
  async function addReview(payload: { name: string; stars: number; content: string; fallback: Review }): Promise<string> {
    try {
      const res = await api<{
        review: Review;
        place: PlaceItem;
        prediction: { sentiment: string; confidence: number };
      }>(`/places/${place.id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: payload.name, stars: payload.stars, content: payload.content }),
      });
      setReviews((prev) => [res.review, ...prev]);
      setPlace(res.place);
      setReviewFilter(0);
      onReviewCreated?.();
      return `Đã lưu đánh giá! Cảm xúc dự đoán: ${res.prediction.sentiment} (${Math.round(res.prediction.confidence * 100)}%).`;
    } catch {
      const next = [payload.fallback, ...reviews];
      setReviews(next);
      setReviewFilter(0);
      try {
        localStorage.setItem(`foodinsight-reviews-${place.id}`, JSON.stringify(next));
      } catch {
        // ignore storage error
      }
      return "Đã gửi đánh giá demo (offline).";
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
      <PlaceHero place={place} reviewCount={place.reviews} />
      <div className="detail-grid">
        <div className="detail-main">
          <PlaceInfo place={place} menu={menu} />
          <LocationMap place={place} />
          <SentimentSummary place={place} />
        </div>
        <div className="detail-side">
          <ReviewsSection
            submittedReviews={reviews}
            reviewFilter={reviewFilter}
            setReviewFilter={setReviewFilter}
          />
          <ReviewForm focusReview={focusReview} onSubmit={addReview} />
        </div>
      </div>
    </main>
  );
}
