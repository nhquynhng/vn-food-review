// Nhận tên, số sao và nội dung đánh giá từ người dùng.
import { useEffect, useState } from "react";
import Icon from "../../../components/Icon";
import { validateReview } from "../../../lib/places";
import type { Review } from "../lib/reviews";

export default function ReviewForm({
  focusReview,
  onSubmit,
}: {
  focusReview: boolean;
  onSubmit: (payload: { name: string; stars: number; content: string; fallback: Review }) => Promise<string> | string;
}) {
  const [stars, setStars] = useState(5);
  const [reviewName, setReviewName] = useState("");
  const [reviewContent, setReviewContent] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  // Kiểm tra dữ liệu, tạo bản review dự phòng và gọi hàm gửi của trang chi tiết.
  async function submitReview(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateReview(reviewName, reviewContent, stars);
    setError(validation);
    setMessage("");
    if (validation) return;
    const fallback: Review = {
      name: reviewName.trim(),
      content: reviewContent.trim(),
      stars,
      initials: reviewName
        .trim()
        .split(/\s+/)
        .slice(-2)
        .map((part) => part[0])
        .join("")
        .toUpperCase(),
      date: new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date()),
    };
    setSubmitting(true);
    try {
      const msg = await onSubmit({ name: reviewName.trim(), stars, content: reviewContent.trim(), fallback });
      setMessage(msg);
      setReviewContent("");
    } finally {
      setSubmitting(false);
    }
  }
  useEffect(() => {
    if (focusReview)
      document
        .getElementById("write-review")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [focusReview]);

  return (
    <form className="card review-form" id="write-review" onSubmit={submitReview} noValidate>
      <span className="section-kicker">CHIA SẺ CẢM NHẬN</span>
      <h2>Viết đánh giá của bạn</h2>
      <label htmlFor="review-name">
        Tên của bạn
        <input
          id="review-name"
          value={reviewName}
          onChange={(e) => setReviewName(e.target.value)}
          maxLength={80}
          autoComplete="name"
          placeholder="Nhập tên hiển thị"
          aria-describedby={error ? "review-error" : undefined}
        />
      </label>
      <div className="review-rating-label">
        Đánh giá
        <div className="star-input" role="group" aria-label="Đánh giá sao">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              type="button"
              aria-label={`${n} sao`}
              aria-pressed={stars === n}
              className={n <= stars ? "on" : ""}
              key={n}
              onClick={() => setStars(n)}
            >
              ★
            </button>
          ))}
        </div>
      </div>
      <label htmlFor="review-content">
        Nội dung
        <textarea
          id="review-content"
          value={reviewContent}
          onChange={(e) => setReviewContent(e.target.value)}
          maxLength={2000}
          placeholder="Món ăn và trải nghiệm của bạn thế nào?"
          aria-describedby={error ? "review-error" : undefined}
        />
      </label>
      {error && (
        <p id="review-error" className="form-error" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="form-success" role="status">
          {message}
        </p>
      )}
      <button type="submit" className="primary" disabled={submitting}>
        {submitting ? "Đang phân tích…" : "Gửi đánh giá"} <Icon name="arrow" size={17} />
      </button>
    </form>
  );
}
