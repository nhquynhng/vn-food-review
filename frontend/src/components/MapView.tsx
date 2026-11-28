import { useEffect, useRef } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import Icon from "./Icon";
import type { PlaceItem } from "../lib/models";

const STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";

function markerColor(place: PlaceItem): string {
  if (place.popularity_level === "insufficient") return "#64748b";
  if (place.sentiment === "Tích cực") return "#22c55e";
  if (place.sentiment === "Trung lập") return "#eab308";
  return "#ef4444";
}

function getLngLat(place: PlaceItem): [number, number] {
  return [place.longitude ?? 105.7876, place.latitude ?? 10.0342];
}

export default function MapView({
  selected,
  setSelected,
  visiblePlaces,
}: {
  selected: number;
  setSelected: (n: number) => void;
  visiblePlaces: PlaceItem[];
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const userMarkerRef = useRef<maplibregl.Marker | null>(null);
  const lastIdsRef = useRef<string>("");

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: STYLE_URL,
      center: [106.8, 14.5],
      zoom: 5.5,
      attributionControl: false,
    });
    map.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-left");
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];
    if (!visiblePlaces.length) return;

    const bounds = new maplibregl.LngLatBounds();
    for (const p of visiblePlaces) {
      const lngLat = getLngLat(p);
      bounds.extend(lngLat);
      const color = markerColor(p);
      const isSelected = selected === p.id;

      const el = document.createElement("button");
      el.type = "button";
      el.setAttribute("aria-label", `${p.name}, ${p.rating} sao`);
      el.style.cssText = [
        "display:inline-flex",
        "align-items:center",
        "gap:4px",
        `padding:${isSelected ? "6px 11px" : "4px 9px"}`,
        "border-radius:999px",
        `background:${color}`,
        "color:#fff",
        "font-weight:700",
        `font-size:${isSelected ? "13px" : "12px"}`,
        "box-shadow:0 6px 16px rgba(15,23,42,.22)",
        `border:2.5px solid ${isSelected ? "#0f172a" : "#fff"}`,
        "cursor:pointer",
        "white-space:nowrap",
      ].join(";");
      el.textContent = `★ ${p.rating}`;
      el.onclick = () => {
        setSelected(p.id);
        map.flyTo({ center: lngLat, zoom: Math.max(map.getZoom(), 14), duration: 600 });
      };

      const preview = document.createElement("div");
      preview.className = "map-place-preview";
      const header = document.createElement("div");
      header.className = "map-place-preview-header";
      const image = document.createElement("img");
      image.src = p.image;
      image.alt = "";
      const info = document.createElement("div");
      const name = document.createElement("strong");
      name.textContent = p.name;
      const location = document.createElement("small");
      location.textContent = p.location;
      const rating = document.createElement("div");
      rating.textContent = `★ ${p.rating.toLocaleString("vi-VN")} · ${p.reviews.toLocaleString("vi-VN")} đánh giá`;
      const price = document.createElement("div");
      price.textContent = p.price ? `Khoảng giá ${p.price}` : "Chưa có thông tin giá";
      info.append(name, location);
      header.append(image, info);
      preview.append(header, rating, price);

      const popup = new maplibregl.Popup({ offset: 22, closeButton: false, focusAfterOpen: false })
        .setLngLat(lngLat)
        .setDOMContent(preview);

      const marker = new maplibregl.Marker({ element: el }).setLngLat(lngLat).setPopup(popup).addTo(map);
      el.addEventListener("pointerenter", (event) => {
        if (event.pointerType !== "touch" && !popup.isOpen()) popup.addTo(map);
      });
      el.addEventListener("pointerleave", (event) => {
        if (event.pointerType !== "touch" && !el.matches(":focus-visible")) popup.remove();
      });
      el.addEventListener("focus", () => {
        if (el.matches(":focus-visible") && !popup.isOpen()) popup.addTo(map);
      });
      el.addEventListener("blur", () => {
        if (!el.matches(":hover")) popup.remove();
      });
      markersRef.current.push(marker);
    }

    const idsKey = visiblePlaces.map((p) => p.id).join(",");
    if (idsKey !== lastIdsRef.current) {
      lastIdsRef.current = idsKey;
      if (visiblePlaces.length === 1) {
        map.flyTo({ center: getLngLat(visiblePlaces[0]), zoom: 14 });
      } else {
        map.fitBounds(bounds, { padding: 48, maxZoom: 13 });
      }
    }
  }, [visiblePlaces, selected, setSelected]);

  function fitAll() {
    const map = mapRef.current;
    if (!map || !visiblePlaces.length) return;
    if (visiblePlaces.length === 1) {
      map.flyTo({ center: getLngLat(visiblePlaces[0]), zoom: 14 });
    } else {
      const bounds = new maplibregl.LngLatBounds();
      visiblePlaces.forEach((p) => bounds.extend(getLngLat(p)));
      map.fitBounds(bounds, { padding: 48, maxZoom: 13 });
    }
    setSelected(visiblePlaces[0].id);
  }

  function locateMe() {
    const map = mapRef.current;
    if (!map) return;
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lngLat: [number, number] = [pos.coords.longitude, pos.coords.latitude];
          userMarkerRef.current?.remove();
          userMarkerRef.current = new maplibregl.Marker({ color: "#0284c7" }).setLngLat(lngLat).addTo(map);
          map.flyTo({ center: lngLat, zoom: 14, duration: 700 });
        },
        () => {
          const target = visiblePlaces.find((p) => p.id === selected) ?? visiblePlaces[0];
          if (target) map.flyTo({ center: getLngLat(target), zoom: 14, duration: 700 });
        },
        { enableHighAccuracy: true, timeout: 6000 },
      );
    } else {
      const target = visiblePlaces.find((p) => p.id === selected) ?? visiblePlaces[0];
      if (target) map.flyTo({ center: getLngLat(target), zoom: 14, duration: 700 });
    }
  }

  return (
    <div className="map-card card">
      <div className="map-toolbar">
        <span>
          <b>{visiblePlaces.length} địa điểm</b> trên bản đồ
        </span>
        <button type="button" onClick={fitAll}>
          <Icon name="pin" size={16} />
          Xem toàn bộ
        </button>
      </div>
      <div className="map-canvas">
        <div ref={containerRef} style={{ width: "100%", height: "100%", minHeight: 420 }} />
        <div className="map-zoom" style={{ zIndex: 10 }}>
          <button type="button" aria-label="Định vị vị trí hiện tại" title="Định vị" onClick={locateMe} style={{ display: "grid", placeItems: "center" }}>
            <Icon name="pin" size={15} />
          </button>
          <button type="button" aria-label="Phóng to bản đồ" onClick={() => mapRef.current?.zoomIn()}>
            +
          </button>
          <button type="button" aria-label="Thu nhỏ bản đồ" onClick={() => mapRef.current?.zoomOut()}>
            −
          </button>
        </div>
        <div className="legend" style={{ zIndex: 10 }}>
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
