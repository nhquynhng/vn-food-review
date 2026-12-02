// Nhóm các bình luận tích cực và tiêu cực theo chủ đề để xem minh chứng.
import { useEffect, useRef, useState } from "react";
import Icon from "../../../components/Icon";
import { api, type PlaceItem } from "../../../lib/models";
import type { Review } from "../../detail/lib/reviews";

const topics = [
  { name: "Món ăn", pattern: /món|khẩu vị|hương vị|nước dùng|topping|đậm đà|vừa miệng/iu },
  { name: "Giá cả", pattern: /giá|đắt|rẻ|túi tiền|tiết kiệm/iu },
  { name: "Phục vụ", pattern: /phục vụ|nhân viên|chờ|lên món|ra món/iu },
  { name: "Không gian", pattern: /không gian|chỗ ngồi|đậu xe|bãi xe|thoáng|ồn ào/iu },
  { name: "Vệ sinh", pattern: /sạch|bẩn|vệ sinh/iu },
];
const sentiments = [
  { name: "Tích cực", title: "Điểm được yêu thích", className: "positive" },
  { name: "Tiêu cực", title: "Điểm bị phàn nàn", className: "negative" },
];
type Evidence = { topic: string; sentiment: string; reviews: Review[] };

export default function ReviewInsights({
  places,
  dateFrom,
  onDetail,
}: {
  places: PlaceItem[];
  dateFrom: string;
  onDetail: (id: number) => void;
}) {
  const [selectedId, setSelectedId] = useState<number>();
  const [category, setCategory] = useState("Tất cả");
  const [result, setResult] = useState<{ id: number; reviews?: Review[] }>();
  const [evidence, setEvidence] = useState<Evidence | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const place = places.find((item) => item.id === selectedId) ?? places[0];
  const placeId = place?.id;

  // Lấy bình luận của quán đang chọn và hủy request khi chọn quán khác.
  useEffect(() => {
    if (placeId == null) return;
    const controller = new AbortController();
    api<{ reviews: Review[] }>(`/places/${placeId}`, { signal: controller.signal })
      .then(({ reviews }) => setResult({ id: placeId, reviews }))
      .catch(() => {
        if (!controller.signal.aborted) setResult({ id: placeId });
      });
    return () => controller.abort();
  }, [placeId]);

  const reviews = result?.id === placeId ? result?.reviews : undefined;
  // Chỉ thống kê bình luận từ ngày bắt đầu đang lọc trên dashboard.
  const inPeriod = dateFrom
    ? reviews?.filter((review) => review.created_at && review.created_at >= dateFrom)
    : reviews;
  const visibleTopics =
    category === "Tất cả" ? topics : topics.filter(({ name }) => name === category);
  // Mở hộp thoại chứa bình luận minh chứng khi người dùng chọn một chủ đề.
  useEffect(() => {
    if (evidence) dialog.current?.showModal();
  }, [evidence]);

  return (
    <section className="card review-insights-section">
      <div className="review-insights-head">
        <div>
          <span className="section-kicker">PHÂN TÍCH BÌNH LUẬN</span>
          <h2>Thực khách nói gì?</h2>
          <p>Xem những chủ đề xuất hiện trong bình luận tích cực và tiêu cực của từng quán.</p>
        </div>
        <label>
          Quán ăn
          <select
            value={placeId ?? ""}
            disabled={!place}
            onChange={(event) => setSelectedId(Number(event.target.value))}
          >
            {!place && <option value="">Không có quán phù hợp</option>}
            {places.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="topic-filter" aria-label="Lọc chủ đề">
        {["Tất cả", ...topics.map(({ name }) => name)].map((topic) => (
          <button
            key={topic}
            type="button"
            aria-pressed={category === topic}
            onClick={() => setCategory(topic)}
          >
            {topic}
          </button>
        ))}
      </div>
      {inPeriod?.length ? (
        <div className="topic-columns">
          {sentiments.map((sentiment) => (
            <div className={`topic-column ${sentiment.className}`} key={sentiment.name}>
              <h3>{sentiment.title}</h3>
              {visibleTopics.map(({ name, pattern }) => {
                // Dò từ khóa chủ đề trong bình luận đã được mô hình gắn nhãn cảm xúc.
                const matches = inPeriod.filter(
                  (review) => review.sentiment === sentiment.name && pattern.test(review.content),
                );
                return (
                  <button
                    className="topic-row"
                    type="button"
                    key={name}
                    disabled={!matches.length}
                    onClick={() => {
                      setEvidence({ topic: name, sentiment: sentiment.name, reviews: matches });
                    }}
                  >
                    <span>
                      <b>{name}</b>
                      <small>{matches.length.toLocaleString("vi-VN")} bình luận</small>
                    </span>
                    <span className="topic-bar" aria-hidden="true">
                      <i style={{ width: `${(matches.length / inPeriod.length) * 100}%` }} />
                    </span>
                    <Icon name="arrow" size={15} />
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      ) : (
        <p className="insights-status" role="status">
          {!place
            ? "Chưa có quán để phân tích."
            : result?.id !== placeId
              ? "Đang tải bình luận…"
              : reviews
                ? "Chưa có bình luận trong khoảng thời gian đã chọn."
                : "Chưa tải được bình luận của quán này."}
        </p>
      )}
      <p className="insights-note">
        Chủ đề được nhận diện theo từ khóa. Nhãn cảm xúc áp dụng cho toàn bộ bình luận.
      </p>
      <dialog
        ref={dialog}
        className="evidence-drawer"
        aria-labelledby="evidence-title"
        onClose={() => setEvidence(null)}
      >
        {evidence && (
          <>
            <button
              type="button"
              className="drawer-close"
              aria-label="Đóng bình luận"
              onClick={() => dialog.current?.close()}
            >
              ×
            </button>
            <span className="section-kicker">{evidence.sentiment}</span>
            <h2 id="evidence-title">{evidence.topic}</h2>
            <p>
              {evidence.reviews.length.toLocaleString("vi-VN")} bình luận tại {place?.name}
            </p>
            <div className="evidence-list">
              {evidence.reviews.map((review, index) => (
                <article key={review.id ?? index}>
                  <header>
                    <b>{review.name}</b>
                    <small>{review.date}</small>
                  </header>
                  <p>{review.content}</p>
                </article>
              ))}
            </div>
            {place && (
              <button
                className="primary"
                onClick={() => {
                  dialog.current?.close();
                  onDetail(place.id);
                }}
              >
                Xem chi tiết quán <Icon name="arrow" size={16} />
              </button>
            )}
          </>
        )}
      </dialog>
    </section>
  );
}
