import Icon from "../../../components/Icon";
import { places } from "../../../data/places";
import MapView from "../../../components/MapView";
import { placeDetails } from "../../../data/place-details";

export default function LocationMap({ place }: { place: (typeof places)[number] }) {
  const details = placeDetails[place.id];
  return (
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
  );
}
