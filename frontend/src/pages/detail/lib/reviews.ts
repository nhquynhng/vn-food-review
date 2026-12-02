// Khai báo kiểu review và đọc dữ liệu đánh giá lưu ở trình duyệt.
import { validateReview } from "../../../lib/places";

export type Review = {
  id?: number;
  initials: string;
  name: string;
  stars: number;
  date: string;
  created_at?: string;
  content: string;
  sentiment?: string;
  model_key?: string;
};

// Đọc localStorage theo ID quán, chỉ giữ review có trường và giá trị hợp lệ.
export function readReviews(placeId: number): Review[] {
  try {
    const value: unknown = JSON.parse(
      localStorage.getItem(`foodinsight-reviews-${placeId}`) || "[]",
    );
    if (!Array.isArray(value)) return [];
    return value.filter(
      (review): review is Review =>
        review &&
        typeof review.name === "string" &&
        typeof review.content === "string" &&
        typeof review.initials === "string" &&
        typeof review.date === "string" &&
        typeof review.stars === "number" &&
        !validateReview(review.name, review.content, review.stars),
    );
  } catch {
    return [];
  }
}
