// Hiển thị bản đồ MapLibre, điểm quán, cụm điểm và vị trí người dùng.
import { useEffect, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import Icon from "./Icon";
import type { PlaceItem } from "../lib/models";

const STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";

// Chọn màu theo cảm xúc. Quán thiếu đánh giá dùng màu xám.
function markerColor(place: PlaceItem): string {
  if (place.popularity_level === "insufficient" || !place.reviews) return "#64748b";
  if (place.sentiment === "Tích cực") return "#22c55e";
  if (place.sentiment === "Trung lập") return "#eab308";
  return "#ef4444";
}

// Trả tọa độ theo thứ tự kinh độ, vĩ độ mà MapLibre cần.
function getLngLat(place: PlaceItem): [number, number] {
  return [place.longitude ?? 105.7876, place.latitude ?? 10.0342];
}

export default function MapView({
  selected,
  setSelected,
  visiblePlaces,
  focusPlaceId,
  onDetail,
}: {
  selected: number;
  setSelected: (n: number) => void;
  visiblePlaces: PlaceItem[];
  focusPlaceId?: number;
  onDetail?: (id: number) => void;
}) {
  const [mode, setMode] = useState<"places" | "sentiment">("places");
  const [legendOpen, setLegendOpen] = useState(true);
  const [zoomLevel, setZoomLevel] = useState(5);
  const activePlace = onDetail ? visiblePlaces.find((place) => place.id === selected) : undefined;
  const focusedPlace = visiblePlaces.find((place) => place.id === focusPlaceId);
  const focusLat = focusedPlace?.latitude;
  const focusLng = focusedPlace?.longitude;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const userMarkerRef = useRef<maplibregl.Marker | null>(null);
  const lastIdsRef = useRef<string>("");

  // Khởi tạo bản đồ, theo dõi mức zoom và giải phóng bản đồ khi component rời trang.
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
    map.on("zoomend", () => setZoomLevel(Math.floor(map.getZoom())));
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Vẽ lại điểm quán khi dữ liệu hoặc mức zoom đổi, gom các điểm gần nhau khi nhìn từ xa.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];
    if (!visiblePlaces.length) return;

    const bounds = new maplibregl.LngLatBounds();
    const groups = new Map<string | number, PlaceItem[]>();
    for (const place of visiblePlaces) {
      const position = getLngLat(place);
      bounds.extend(position);
      let key: string | number = place.id;
      if (onDetail && zoomLevel < 11) {
        const coordinate = maplibregl.MercatorCoordinate.fromLngLat(position);
        const cells = (512 * 2 ** zoomLevel) / 45;
        key = `${Math.floor(coordinate.x * cells)}:${Math.floor(coordinate.y * cells)}`;
      }
      const group = groups.get(key);
      if (group) group.push(place);
      else groups.set(key, [place]);
    }
    for (const group of groups.values()) {
      if (group.length > 1) {
        const clusterBounds = new maplibregl.LngLatBounds();
        group.forEach((place) => clusterBounds.extend(getLngLat(place)));
        const element = document.createElement("button");
        element.type = "button";
        element.className = `map-cluster-button map-cluster-${mode}`;
        element.textContent = String(group.length);
        element.setAttribute("aria-label", `Phóng to nhóm ${group.length} địa điểm`);
        element.onclick = () => {
          const targetZoom = Math.min(13, Math.max(11, zoomLevel + 2));
          map.fitBounds(clusterBounds, { padding: 60, maxZoom: targetZoom });
        };
        markersRef.current.push(
          new maplibregl.Marker({ element }).setLngLat(clusterBounds.getCenter()).addTo(map),
        );
        continue;
      }
      const p = group[0];
      const lngLat = getLngLat(p);
      const color = mode === "places" && onDetail ? "#087eaa" : markerColor(p);
      const isSelected = selected === p.id;

      const el = document.createElement("button");
      el.type = "button";
      const hasSentiment = p.reviews > 0 && p.popularity_level !== "insufficient";
      el.setAttribute(
        "aria-label",
        `${p.name}, ${mode === "sentiment" ? (hasSentiment ? p.sentiment : "chưa đủ đánh giá") : `${p.rating} sao`}`,
      );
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
      el.textContent =
        mode === "sentiment"
          ? hasSentiment
            ? p.sentiment === "Tích cực"
              ? "☺"
              : p.sentiment === "Trung lập"
                ? "—"
                : "☹"
            : "?"
          : `★ ${p.rating}`;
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

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat(lngLat)
        .setPopup(popup)
        .addTo(map);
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
  }, [visiblePlaces, selected, setSelected, mode, onDetail, zoomLevel]);

  // Đưa bản đồ đến quán được yêu cầu từ liên kết.
  useEffect(() => {
    if (focusLng == null || focusLat == null) return;
    mapRef.current?.flyTo({ center: [focusLng, focusLat], zoom: 14 });
  }, [focusPlaceId, focusLng, focusLat]);

  // Điều chỉnh khung nhìn để thấy tất cả quán đang hiển thị.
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

  // Xin vị trí trình duyệt và lùi về điểm quán nếu không lấy được vị trí.
  function locateMe() {
    const map = mapRef.current;
    if (!map) return;
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lngLat: [number, number] = [pos.coords.longitude, pos.coords.latitude];
          userMarkerRef.current?.remove();
          userMarkerRef.current = new maplibregl.Marker({ color: "#0284c7" })
            .setLngLat(lngLat)
            .addTo(map);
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
        {onDetail && (
          <div className="map-mode-switcher" aria-label="Chế độ hiển thị bản đồ">
            <button
              type="button"
              aria-pressed={mode === "places"}
              onClick={() => setMode("places")}
            >
              <Icon name="pin" size={15} />
              Địa điểm
            </button>
            <button
              type="button"
              aria-pressed={mode === "sentiment"}
              onClick={() => setMode("sentiment")}
            >
              <Icon name="activity" size={15} />
              Cảm xúc
            </button>
          </div>
        )}
        {mode === "sentiment" && activePlace && onDetail && (
          <div className="map-sentiment-preview">
            <div className="map-place-preview-header">
              <img src={activePlace.image} alt="" />
              <div>
                <strong>{activePlace.name}</strong>
                <small>{activePlace.location}</small>
              </div>
            </div>
            <p>
              ★ {activePlace.rating} · {activePlace.reviews.toLocaleString("vi-VN")} đánh giá
            </p>
            {activePlace.price && <p>{activePlace.price}</p>}
            {activePlace.reviews && activePlace.popularity_level !== "insufficient" ? (
              <>
                <p>
                  <b>{activePlace.popularity_score ?? activePlace.positive}/100</b> điểm yêu thích
                </p>
                <div className="map-sentiment-stack" aria-hidden="true">
                  <i className="green" style={{ width: `${activePlace.positive}%` }} />
                  <i className="yellow" style={{ width: `${activePlace.neutral ?? 0}%` }} />
                  <i className="red" style={{ width: `${activePlace.negative ?? 0}%` }} />
                </div>
                <p>
                  {activePlace.positive}% tích cực
                  {activePlace.neutral != null && ` · ${activePlace.neutral}% trung lập`}
                  {activePlace.negative != null && ` · ${activePlace.negative}% tiêu cực`}
                </p>
              </>
            ) : (
              <p>Chưa đủ dữ liệu đánh giá</p>
            )}
            <button type="button" className="primary" onClick={() => onDetail(activePlace.id)}>
              Xem chi tiết quán <Icon name="arrow" size={15} />
            </button>
          </div>
        )}
        <div className="map-zoom" style={{ zIndex: 10 }}>
          <button
            type="button"
            aria-label="Định vị vị trí hiện tại"
            title="Định vị"
            onClick={locateMe}
            style={{ display: "grid", placeItems: "center" }}
          >
            <Icon name="pin" size={15} />
          </button>
          <button
            type="button"
            aria-label="Phóng to bản đồ"
            onClick={() => mapRef.current?.zoomIn()}
          >
            +
          </button>
          <button
            type="button"
            aria-label="Thu nhỏ bản đồ"
            onClick={() => mapRef.current?.zoomOut()}
          >
            −
          </button>
        </div>
        {(!onDetail || mode === "sentiment") && (
          <div className="legend map-legend" style={{ zIndex: 10 }}>
            {onDetail && (
              <button
                type="button"
                onClick={() => setLegendOpen(!legendOpen)}
                aria-expanded={legendOpen}
              >
                Cảm xúc {legendOpen ? "−" : "+"}
              </button>
            )}
            {(!onDetail || legendOpen) && (
              <>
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
                <span>
                  <i style={{ background: "#64748b" }} />
                  Chưa đủ đánh giá
                </span>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
