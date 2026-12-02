// Hiển thị nhãn cảm xúc của quán với kiểu tương ứng.
import type { Sentiment } from "../data/places";

export default function Badge({ sentiment }: { sentiment: Sentiment }) {
  return (
    <span
      className={`badge ${sentiment === "Tích cực" ? "positive" : sentiment === "Trung lập" ? "neutral" : "negative"}`}
    >
      <span />
      {sentiment}
    </span>
  );
}
