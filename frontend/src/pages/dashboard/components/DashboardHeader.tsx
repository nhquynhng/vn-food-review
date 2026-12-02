// Hiển thị tiêu đề và bộ lọc theo tỉnh, tên quán và thời gian.
import Icon from "../../../components/Icon";
import type { PlaceItem } from "../../../lib/models";
import { provinces } from "../../../lib/vietnam-address";

export default function DashboardHeader({
  places,
  city,
  onCityChange,
  months,
  onMonthsChange,
  query,
  onQueryChange,
  onReset,
}: {
  places: PlaceItem[];
  city: string;
  onCityChange: (city: string) => void;
  months: number;
  onMonthsChange: (months: number) => void;
  query: string;
  onQueryChange: (query: string) => void;
  onReset: () => void;
}) {
  const cities = provinces.map((p) => p.name);

  return (
    <section className="page-intro">
      <div>
        <span className="section-kicker">TỔNG QUAN DỮ LIỆU</span>
        <h1>Tổng quan ẩm thực</h1>
        <p>Khám phá xu hướng đánh giá và cảm xúc của thực khách trên toàn quốc.</p>
      </div>
      <div className="dashboard-filters">
        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: "#fff",
            border: "1px solid #e2e8f0",
            borderRadius: 999,
            padding: "8px 14px",
            fontSize: 13,
          }}
        >
          <Icon name="search" size={16} />
          <input
            type="search"
            aria-label="Tìm quán trên dashboard"
            list="dashboard-places-list"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Tìm quán ăn..."
            style={{
              background: "transparent",
              border: 0,
              outline: "none",
              width: 150,
              fontSize: 13,
            }}
          />
          <datalist id="dashboard-places-list">
            {places.map((p) => (
              <option key={p.id} value={p.name} />
            ))}
          </datalist>
        </label>
        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: "#fff",
            border: "1px solid #e2e8f0",
            borderRadius: 999,
            padding: "8px 14px",
            fontSize: 13,
          }}
        >
          <Icon name="map" size={16} />
          <select
            aria-label="Lọc theo tỉnh thành"
            value={city}
            onChange={(e) => onCityChange(e.target.value)}
            style={{ background: "transparent", border: 0, outline: "none", fontWeight: 600 }}
          >
            <option value="Toàn quốc">Toàn quốc</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: "#fff",
            border: "1px solid #e2e8f0",
            borderRadius: 999,
            padding: "8px 14px",
            fontSize: 13,
          }}
        >
          <Icon name="calendar" size={16} />
          <select
            aria-label="Lọc theo thời gian"
            value={months}
            onChange={(e) => onMonthsChange(Number(e.target.value))}
            style={{ background: "transparent", border: 0, outline: "none", fontWeight: 600 }}
          >
            <option value={12}>12 tháng qua</option>
            <option value={6}>6 tháng qua</option>
            <option value={3}>3 tháng qua</option>
            <option value={-1}>30 ngày qua</option>
            <option value={0}>Tất cả thời gian</option>
          </select>
        </label>
        {(city !== "Toàn quốc" || months !== 12 || query) && (
          <button type="button" onClick={onReset}>
            <Icon name="reset" size={15} />
            Đặt lại
          </button>
        )}
      </div>
    </section>
  );
}
