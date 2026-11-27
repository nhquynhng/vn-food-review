import { useEffect, useRef } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import Icon from "../../../components/Icon";
import MapView from "../../../components/MapView";
import { placeDetails } from "../../../data/place-details";
import type { PlaceItem } from "../../../lib/models";

export default function LocationMap({ place }: { place: PlaceItem }) {
  const details = placeDetails[place.id];
  const miniRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!miniRef.current) return;
    const lngLat: [number, number] = [place.longitude ?? 105.7876, place.latitude ?? 10.0342];
    const map = new maplibregl.Map({
      container: miniRef.current,
      style: "https://tiles.openfreemap.org/styles/liberty",
      center: lngLat,
      zoom: 14.5,
      interactive: false,
      attributionControl: false,
    });
    new maplibregl.Marker({ color: "#0ea5e9" }).setLngLat(lngLat).addTo(map);
    return () => {
      map.remove();
    };
  }, [place.id, place.latitude, place.longitude]);

  return (
    <section className="card mini-map">
      <div className="card-title">
        <h2 className="detail-section-title">Địa chỉ quán</h2>
        <button type="button" onClick={() => document.getElementById("place-map")?.showPopover()}>
          Mở bản đồ lớn <Icon name="arrow" size={14} />
        </button>
      </div>
      <div className="location-address">
        <span>
          <Icon name="pin" size={20} />
        </span>
        <div>
          <b>{place.name}</b>
          <p>{details?.address || place.location}</p>
        </div>
      </div>
      <div className="map-preview" ref={miniRef} style={{ minHeight: 160 }} />
      <div id="place-map" popover="auto" className="expanded-map card">
        <div className="card-title">
          <h2>Bản đồ địa điểm mô phỏng</h2>
          <button type="button" popoverTarget="place-map" popoverTargetAction="hide">
            Đóng ×
          </button>
        </div>
        <MapView selected={place.id} setSelected={() => {}} visiblePlaces={[place]} />
      </div>
    </section>
  );
}
