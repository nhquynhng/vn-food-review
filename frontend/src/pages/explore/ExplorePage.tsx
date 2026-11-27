import { useMemo, useState } from "react";
import Icon from "../../components/Icon";
import MapView from "../../components/MapView";
import { places } from "../../data/places";
import {
  defaultFilters,
  filterPlaces,
  sortPlaces,
  type Filters as PlaceFilters,
} from "../../lib/places";
import SearchFilters from "./components/SearchFilters";
import ExploreHero from "./components/ExploreHero";
import PlacePanel from "./components/PlacePanel";
import PlaceCard from "./components/PlaceCard";
import type { PlaceItem } from "../../lib/models";
export default function ExplorePage({
  placesList = places,
  onDetail,
  onWriteReview,
  filters,
  setFilters,
}: {
  placesList?: PlaceItem[];
  onDetail: (id: number) => void;
  onWriteReview: (id: number) => void;
  filters: PlaceFilters;
  setFilters: (filters: PlaceFilters) => void;
}) {
  const [selected, setSelected] = useState(1);
  const [sort, setSort] = useState("Điểm cao nhất");
  const matching = useMemo(() => filterPlaces(placesList, filters), [placesList, filters]);
  const place = matching.find((p) => p.id === selected) || matching[0];
  const visible = useMemo(() => sortPlaces(matching, sort).slice(0, 4), [matching, sort]);
  return (
    <main>
      <ExploreHero />
      <div className="page-shell">
        <SearchFilters placesList={placesList} filters={filters} onChange={setFilters} />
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
