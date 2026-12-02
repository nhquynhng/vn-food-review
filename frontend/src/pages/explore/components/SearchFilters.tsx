// Tạo bộ lọc tìm quán và cập nhật khu vực theo tỉnh/thành đã chọn.
import Icon from "../../../components/Icon";
import { places as fallbackPlaces } from "../../../data/places";
import type { PlaceItem } from "../../../lib/models";
import { defaultFilters, type Filters as PlaceFilters } from "../../../lib/places";
import { getWardsByProvinceName, provinces } from "../../../lib/vietnam-address";

export default function SearchFilters({
  placesList = fallbackPlaces,
  filters,
  onChange,
}: {
  placesList?: PlaceItem[];
  filters: PlaceFilters;
  onChange: (filters: PlaceFilters) => void;
}) {
  const cities = provinces.map((p) => p.name);
  const areas =
    filters.city === defaultFilters.city
      ? [...new Set(placesList.map((place) => place.location.split(", ")[0]))]
      : getWardsByProvinceName(filters.city).map((w) => w.name);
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
            placeholder="Tìm theo tên quán..."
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
