import { useState } from "react";
import Icon from "./Icon";
import { places } from "../data/places";

export default function MapView({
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
