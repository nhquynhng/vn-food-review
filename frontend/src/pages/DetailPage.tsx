import { useEffect, useState } from "react";
import { Icon, Badge } from "../components/Layout";
import { places, images, type Sentiment } from "../data/places";
import { placeDetails } from "../data/place-details";
import { validateReview } from "../lib/places";
import { MapView } from "./DiscoverPage";

type Review = { initials: string; name: string; stars: number; date: string; content: string };

function readReviews(placeId: number): Review[] {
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

export default function DetailPage({
  back,
  focusReview,
  place,
}: {
  back: () => void;
  focusReview: boolean;
  place: (typeof places)[number];
}) {
  const [stars, setStars] = useState(5);
  const [showMore, setShowMore] = useState(false);
  const [reviewFilter, setReviewFilter] = useState(0);
  const [showMoreReviews, setShowMoreReviews] = useState(false);
  const [submittedReviews, setSubmittedReviews] = useState(() => readReviews(place.id));
  const [reviewName, setReviewName] = useState("");
  const [reviewContent, setReviewContent] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const details = placeDetails[place.id];
  const reviewCount = place.reviews + submittedReviews.length;
  function submitReview(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateReview(reviewName, reviewContent, stars);
    setError(validation);
    setMessage("");
    if (validation) return;
    const review: Review = {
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
    const next = [review, ...submittedReviews];
    setSubmittedReviews(next);
    setReviewContent("");
    setReviewFilter(0);
    setMessage("Đã gửi đánh giá demo. Cảm ơn bạn đã chia sẻ!");
    try {
      localStorage.setItem(`foodinsight-reviews-${place.id}`, JSON.stringify(next));
    } catch {
      setMessage(
        "Đã gửi đánh giá cho phiên hiện tại. Trình duyệt không cho phép lưu trên thiết bị.",
      );
    }
  }
  useEffect(() => {
    if (focusReview)
      document
        .getElementById("write-review")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [focusReview]);
  const reviews = [
    {
      initials: "MA",
      name: "Minh Anh",
      stars: 5,
      date: "12/06/2024",
      content: "Món ăn đậm vị miền Tây, nước dùng ngọt thanh và phục vụ rất nhanh.",
      sentiment: "Tích cực" as Sentiment,
    },
    {
      initials: "TT",
      name: "Thanh Tùng",
      stars: 4,
      date: "10/06/2024",
      content: "Không gian ven sông dễ chịu, cuối tuần hơi đông một chút.",
      sentiment: "Trung lập" as Sentiment,
    },
    {
      initials: "NL",
      name: "Ngọc Lan",
      stars: 5,
      date: "08/06/2024",
      content: "Phần ăn đầy đặn, rau tươi. Mình sẽ giới thiệu cho bạn bè.",
      sentiment: "Tích cực" as Sentiment,
    },
    {
      initials: "HP",
      name: "Hoàng Phúc",
      stars: 3,
      date: "05/06/2024",
      content: "Nước dùng ổn, quán sạch nhưng thời gian chờ món hơi lâu.",
      sentiment: "Trung lập" as Sentiment,
    },
    {
      initials: "PT",
      name: "Phương Thảo",
      stars: 5,
      date: "02/06/2024",
      content: "Topping nhiều, giá hợp lý và nhân viên rất nhiệt tình.",
      sentiment: "Tích cực" as Sentiment,
    },
    {
      initials: "QM",
      name: "Quốc Minh",
      stars: 2,
      date: "29/05/2024",
      content: "Quán khá đông nên món lên chậm, khẩu vị hơi ngọt với mình.",
      sentiment: "Tiêu cực" as Sentiment,
    },
    {
      initials: "HN",
      name: "Hà Ngân",
      stars: 4,
      date: "27/05/2024",
      content: "Vị trí dễ tìm, chỗ ngồi thoáng và món ăn vừa miệng.",
      sentiment: "Tích cực" as Sentiment,
    },
    {
      initials: "DT",
      name: "Đức Thịnh",
      stars: 1,
      date: "24/05/2024",
      content: "Trải nghiệm chưa được như mong đợi vào giờ cao điểm.",
      sentiment: "Tiêu cực" as Sentiment,
    },
  ];
  const allReviews = [...submittedReviews, ...reviews];
  const filteredReviews = reviewFilter
    ? allReviews.filter((review) => review.stars === reviewFilter)
    : allReviews;
  const visibleReviews = filteredReviews.slice(0, showMoreReviews ? filteredReviews.length : 5);
  return (
    <main className="page-shell inner-page">
      <button className="detail-back" onClick={back} aria-label="Trở về trang khám phá">
        <span>←</span>
        <span>
          <small>Trở về</small>Trang khám phá
        </span>
      </button>
      <section className="detail-hero card">
        <img src={place.id === 1 ? images.hero : place.image} alt={place.name} />
        <div className="detail-overlay">
          <Badge sentiment={place.sentiment} />
          <h1>{place.name}</h1>
          <p>
            <Icon name="pin" size={18} />
            {place.location}
          </p>
          <div>
            <strong>{place.rating}</strong>
            <span className="stars">★★★★★</span>
            <small>{reviewCount.toLocaleString("vi-VN")} đánh giá</small>
          </div>
        </div>
      </section>
      <div className="detail-grid">
        <div className="detail-main">
          <section className={`card info-card ${showMore ? "expanded" : ""}`}>
            <div className="card-title">
              <h2 className="detail-section-title">Thông tin quán</h2>
              <Badge sentiment={place.sentiment} />
            </div>
            <p>{details.description}</p>
            <div className="info-list">
              <span>
                <b>Giờ mở cửa</b>
                <i className="open-dot" />
                {place.hours}
              </span>
              <span>
                <b>Khoảng giá</b>
                {place.price}
              </span>
              <span>
                <b>Phù hợp</b>Gia đình, nhóm bạn
              </span>
            </div>
            <div className="embedded-menu">
              <div className="menu-heading">
                <h3 className="detail-section-title">Thực đơn</h3>
                {showMore && <small>Giá có thể thay đổi tại quán</small>}
              </div>
              {!showMore && (
                <button className="show-more menu-collapsed" onClick={() => setShowMore(true)}>
                  Xem thêm thực đơn <span>↓</span>
                </button>
              )}
              {showMore && (
                <div className="menu-expanded">
                  {details.menu.map((x) => (
                    <div className="menu-row" key={x[0]}>
                      <span>
                        <b>{x[0]}</b>
                        <small>{x[1]}</small>
                      </span>
                      <strong>{x[2]}</strong>
                    </div>
                  ))}
                  <div className="shop-description">
                    <h4>Mô tả thêm</h4>
                    <p>
                      Quán có khu vực ngồi trong nhà và ven sông, nhận phục vụ nhóm đông. Món có thể
                      điều chỉnh độ cay; vui lòng báo trước với nhân viên khi gọi món.
                    </p>
                    <div>
                      <span>Phục vụ tại chỗ</span>
                      <span>Có chỗ đậu xe</span>
                      <span>Phù hợp trẻ em</span>
                    </div>
                  </div>
                  <button className="show-more" onClick={() => setShowMore(false)}>
                    Thu gọn thực đơn <span>↑</span>
                  </button>
                </div>
              )}
            </div>
            <p className="mock-note">* Dữ liệu minh họa, chưa được xác minh thực tế.</p>
          </section>
          <section className="card mini-map">
            <div className="card-title">
              <h2 className="detail-section-title">Địa chỉ quán</h2>
              <button onClick={() => document.getElementById("place-map")?.showPopover()}>
                Mở bản đồ lớn <Icon name="arrow" size={14} />
              </button>
            </div>
            <div className="location-address">
              <span>
                <Icon name="pin" size={20} />
              </span>
              <div>
                <b>{place.name}</b>
                <p>{details.address}</p>
              </div>
            </div>
            <div className="map-preview">
              <div className="road r1" />
              <div className="road r2" />
              <span
                className={`map-marker ${place.sentiment === "Tích cực" ? "pos" : place.sentiment === "Trung lập" ? "neu" : "neg"} active`}
              >
                <Icon name="pin" />
                <span>{place.rating}</span>
              </span>
            </div>
            <div id="place-map" popover="auto" className="expanded-map card">
              <div className="card-title">
                <h2>Bản đồ địa điểm mô phỏng</h2>
                <button popoverTarget="place-map" popoverTargetAction="hide">
                  Đóng ×
                </button>
              </div>
              <MapView selected={place.id} setSelected={() => {}} visiblePlaces={[place]} />
            </div>
          </section>
          <section className="card sentiment-card">
            <div className="card-title">
              <div>
                <span className="section-kicker">PHÂN TÍCH CẢM XÚC</span>
                <h2>Khách hàng cảm thấy thế nào?</h2>
              </div>
            </div>
            <div className="sentiment-visual">
              <div
                className="donut"
                style={{
                  background: `conic-gradient(#22c55e 0 ${place.positive}%, #ffc928 ${place.positive}% ${place.positive + Math.round((100 - place.positive) * 0.75)}%, #f44336 0)`,
                }}
              >
                <div>
                  <b>{place.reviews.toLocaleString("vi-VN")}</b>
                  <small>đánh giá</small>
                </div>
              </div>
              <div className="sentiment-legend">
                <span>
                  <i className="green" />
                  Tích cực <b>{place.positive}%</b>
                </span>
                <span>
                  <i className="yellow" />
                  Trung lập <b>{Math.round((100 - place.positive) * 0.75)}%</b>
                </span>
                <span>
                  <i className="red" />
                  Tiêu cực{" "}
                  <b>{100 - place.positive - Math.round((100 - place.positive) * 0.75)}%</b>
                </span>
              </div>
            </div>
          </section>
        </div>
        <div className="detail-side">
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
            <button type="submit" className="primary">
              Gửi đánh giá <Icon name="arrow" size={17} />
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
