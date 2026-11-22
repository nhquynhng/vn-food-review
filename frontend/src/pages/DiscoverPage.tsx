import { useMemo, useState } from "react";
import { Icon, Badge } from "../components/Layout";
import { places, images } from "../data/places";
import {
  defaultFilters,
  filterPlaces,
  sortPlaces,
  type Filters as PlaceFilters,
} from "../lib/places";

function Filters({
  filters,
  onChange,
}: {
  filters: PlaceFilters;
  onChange: (filters: PlaceFilters) => void;
}) {
  const cities = [...new Set(places.map((place) => place.location.split(", ").pop()!))];
  const areas = [
    ...new Set(
      places
        .filter(
          (place) => filters.city === defaultFilters.city || place.location.endsWith(filters.city),
        )
        .map((place) => place.location.split(", ")[0]),
    ),
  ];
  return (
    <section className="filters card">
      <div className="field search-field">
        <label htmlFor="place-search">Tìm kiếm</label>
        <div>
          <Icon name="search" size={19} />
          <input
            id="place-search"
            value={filters.query}
            onChange={(e) => onChange({ ...filters, query: e.target.value })}
            placeholder="Tên quán hoặc món ăn..."
          />
        </div>
      </div>
      <div className="field">
        <label htmlFor="city-filter">Tỉnh / Thành phố</label>
        <div className="select-field relative">
          <select
            id="city-filter"
            value={filters.city}
            onChange={(e) =>
              onChange({ ...filters, city: e.target.value, area: defaultFilters.area })
            }
          >
            <option>{defaultFilters.city}</option>
            {cities.map((city) => (
              <option key={city}>{city}</option>
            ))}
          </select>
          <Icon name="chevron" size={17} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="area-filter">Khu vực</label>
        <div className="select-field relative">
          <select
            id="area-filter"
            value={filters.area}
            onChange={(e) => onChange({ ...filters, area: e.target.value })}
          >
            <option>{defaultFilters.area}</option>
            {areas.map((area) => (
              <option key={area}>{area}</option>
            ))}
          </select>
          <Icon name="chevron" size={17} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="rating-filter">Điểm đánh giá</label>
        <div className="select-field relative">
          <select
            id="rating-filter"
            value={filters.rating}
            onChange={(e) => onChange({ ...filters, rating: Number(e.target.value) })}
          >
            <option value={0}>Tất cả điểm sao</option>
            <option value={4}>Từ 4.0 sao</option>
            <option value={4.5}>Từ 4.5 sao</option>
          </select>
          <Icon name="chevron" size={17} />
        </div>
      </div>
      <button className="reset" onClick={() => onChange({ ...defaultFilters })}>
        <Icon name="reset" size={18} />
        Đặt lại
      </button>
      <div className="sentiment-filter">
        <span>Mức độ yêu thích</span>
        {["Tất cả", "Tích cực", "Trung lập", "Tiêu cực"].map((item) => (
          <button
            key={item}
            aria-pressed={filters.sentiment === item}
            className={filters.sentiment === item ? `selected ${item}` : ""}
            onClick={() => onChange({ ...filters, sentiment: item })}
          >
            {item !== "Tất cả" && <i />}
            {item}
          </button>
        ))}
      </div>
    </section>
  );
}

export function MapView({
  selected,
  setSelected,
  visiblePlaces,
}: {
  selected: number;
  setSelected: (n: number) => void;
  visiblePlaces: typeof places;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);
  return (
    <div className="map-card card">
      <div className="map-toolbar">
        <span>
          <b>{visiblePlaces.length} địa điểm</b> trong khu vực này
        </span>
        <button
          onClick={() => {
            setZoom(1);
            if (visiblePlaces[0]) setSelected(visiblePlaces[0].id);
          }}
        >
          <Icon name="pin" size={16} />
          Tìm quanh đây
        </button>
      </div>
      <div className="map-canvas">
        <div
          className="absolute inset-0 transition-transform duration-200 ease-out"
          style={{ transform: `scale(${zoom})` }}
        >
          <svg className="river-lines" viewBox="0 0 800 540" preserveAspectRatio="none">
            <path d="M-20 410C140 310 200 500 360 390S610 260 830 350" />
            <path d="M-20 435C150 335 210 525 370 415S620 285 830 375" />
          </svg>
          <div className="map-label label-hanoi">Hà Nội</div>
          <div className="map-label label-hue">Huế</div>
          <div className="map-label label-danang">Đà Nẵng</div>
          <div className="map-label label-hcm">TP. Hồ Chí Minh</div>
          <div className="map-label label-cantho">Cần Thơ</div>
          <div className="road r1" />
          <div className="road r2" />
          <div className="road r3" />
          {visiblePlaces.map((p) => (
            <div
              key={p.id}
              className={`marker-spot ${p.x > 58 ? "align-right" : ""}`}
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
              onMouseEnter={() => setHovered(p.id)}
              onMouseLeave={() => setHovered(null)}
            >
              <button
                onClick={() => setSelected(p.id)}
                onFocus={() => setHovered(p.id)}
                onBlur={() => setHovered(null)}
                className={`map-marker ${p.sentiment === "Tích cực" ? "pos" : p.sentiment === "Trung lập" ? "neu" : "neg"} ${selected === p.id ? "active" : ""}`}
                aria-label={`${p.name}, ${p.rating} sao`}
              >
                <Icon name="pin" size={selected === p.id ? 24 : 19} />
                <span>{p.rating}</span>
              </button>
              <div className={`marker-popover ${hovered === p.id ? "visible" : ""}`} role="tooltip">
                <div className="popover-top">
                  <img src={p.image} alt="" />
                  <div>
                    <strong>{p.name}</strong>
                    <small>{p.location}</small>
                  </div>
                </div>
                <div className="popover-rating">
                  <b>{p.rating}</b>
                  <span>★★★★★</span>
                  <small>{p.reviews.toLocaleString("vi-VN")} đánh giá</small>
                </div>
                <div className="popover-meta">
                  <span>
                    <small>Khoảng giá</small>
                    <b>{p.price}</b>
                  </span>
                  <span>
                    <small>Giờ mở cửa</small>
                    <b>
                      <i /> {p.hours}
                    </b>
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="map-zoom">
          <button
            aria-label="Phóng to bản đồ"
            disabled={zoom >= 1.8}
            onClick={() => setZoom((z) => Math.min(1.8, z + 0.2))}
          >
            +
          </button>
          <button
            aria-label="Thu nhỏ bản đồ"
            disabled={zoom <= 1}
            onClick={() => setZoom((z) => Math.max(1, z - 0.2))}
          >
            −
          </button>
        </div>
        <div className="legend">
          <span>
            <i className="green" />
            Tích cực
          </span>
          <span>
            <i className="yellow" />
            Trung lập
          </span>
          <span>
            <i className="red" />
            Tiêu cực
          </span>
        </div>
      </div>
    </div>
  );
}

function PlacePanel({
  place,
  onDetail,
  onWriteReview,
}: {
  place: (typeof places)[number];
  onDetail: () => void;
  onWriteReview: () => void;
}) {
  const [saved, setSaved] = useState(false);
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
          <blockquote>
            “Nước dùng đậm đà, rau tươi và không gian ven sông rất dễ chịu.”
            <footer>— Minh Anh</footer>
          </blockquote>
          <blockquote>
            “Phục vụ nhanh, phần ăn đầy đặn. Sẽ quay lại cùng gia đình.”
            <footer>— Thanh Tùng</footer>
          </blockquote>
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

function PlaceCard({ place, onDetail }: { place: (typeof places)[number]; onDetail: () => void }) {
  return (
    <article className="place-card card focus-within:ring-2 focus-within:ring-river/50">
      <div className="place-image">
        <img src={place.image} alt="" />
        <Badge sentiment={place.sentiment} />
      </div>
      <div className="place-body">
        <h3>{place.name}</h3>
        <p>
          <Icon name="pin" size={15} />
          {place.location}
        </p>
        <div className="place-stats">
          <span>
            <b>
              <Icon name="star" size={15} />
              {place.rating}
            </b>
            <small>{place.reviews.toLocaleString("vi-VN")} đánh giá</small>
          </span>
          <span>
            <b className="green-text">{place.positive}%</b>
            <small>Tích cực</small>
          </span>
        </div>
        <button onClick={onDetail}>
          Xem chi tiết <Icon name="arrow" size={17} />
        </button>
      </div>
    </article>
  );
}

export default function DiscoverPage({
  onDetail,
  onWriteReview,
  filters,
  setFilters,
}: {
  onDetail: (id: number) => void;
  onWriteReview: (id: number) => void;
  filters: PlaceFilters;
  setFilters: (filters: PlaceFilters) => void;
}) {
  const [selected, setSelected] = useState(1);
  const [sort, setSort] = useState("Điểm cao nhất");
  const matching = useMemo(() => filterPlaces(places, filters), [filters]);
  const place = matching.find((p) => p.id === selected) || matching[0];
  const visible = useMemo(() => sortPlaces(matching, sort).slice(0, 4), [matching, sort]);
  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <span className="hero-kicker">
            <i />
            Ẩm thực Việt, qua góc nhìn cộng đồng
          </span>
          <h1>
            Khám phá <em>hương vị</em>
            <br />
            Việt Nam
          </h1>
          <p>Tìm những quán ăn được yêu thích qua hàng nghìn đánh giá thực tế.</p>
          <div className="hero-proof">
            <span>
              <b>2.480+</b>
              <small>Quán ăn</small>
            </span>
            <span>
              <b>34K+</b>
              <small>Đánh giá</small>
            </span>
            <span>
              <b>42</b>
              <small>Tỉnh thành</small>
            </span>
          </div>
        </div>
        <div className="hero-visual">
          <img src={images.hero} alt="Mâm món Việt bên sông" />
          <span className="food-tag tag-one">Bánh xèo giòn rụm</span>
          <span className="food-tag tag-two">Hương vị quê nhà</span>
        </div>
      </section>
      <div className="page-shell">
        <Filters filters={filters} onChange={setFilters} />
        <section className="section-heading">
          <div>
            <span className="section-kicker">BẢN ĐỒ ẨM THỰC</span>
            <h2>Ăn gì ở {filters.city === defaultFilters.city ? "Cần Thơ" : filters.city}?</h2>
            <p>Chọn một điểm trên bản đồ để xem thông tin và cảm nhận từ thực khách.</p>
          </div>
          <div className="live-pill">
            <i />
            Dữ liệu mô phỏng
          </div>
        </section>
        <section className="map-layout">
          <MapView selected={place?.id ?? 0} setSelected={setSelected} visiblePlaces={matching} />
          {place ? (
            <PlacePanel
              key={place.id}
              place={place}
              onDetail={() => onDetail(place.id)}
              onWriteReview={() => onWriteReview(place.id)}
            />
          ) : (
            <div className="empty card flex flex-col items-center justify-center" role="status">
              <Icon name="search" size={32} />
              <h3>Chưa tìm thấy địa điểm phù hợp</h3>
              <p>Hãy thử thay đổi khu vực hoặc bộ lọc của bạn.</p>
              <button className="text-button" onClick={() => setFilters({ ...defaultFilters })}>
                Đặt lại bộ lọc
              </button>
            </div>
          )}
        </section>
        <section className="favorite-section">
          <div className="section-heading compact">
            <div>
              <span className="section-kicker">GỢI Ý DÀNH CHO BẠN</span>
              <h2>Những quán ăn được yêu thích</h2>
            </div>
            <label className="sort">
              Sắp xếp:{" "}
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option>Điểm cao nhất</option>
                <option>Tỷ lệ tích cực</option>
                <option>Nhiều đánh giá nhất</option>
              </select>
            </label>
          </div>
          {visible.length ? (
            <div className="place-grid">
              {visible.map((p) => (
                <PlaceCard key={p.id} place={p} onDetail={() => onDetail(p.id)} />
              ))}
            </div>
          ) : (
            <div className="empty card flex flex-col items-center justify-center">
              <Icon name="search" size={32} />
              <h3>Chưa tìm thấy địa điểm phù hợp</h3>
              <p>Hãy thử thay đổi khu vực hoặc bộ lọc của bạn.</p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
