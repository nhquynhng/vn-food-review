// Hiển thị mô tả, thông tin liên hệ, tiện ích và thực đơn của quán.
import { useState } from "react";
import Badge from "../../../components/Badge";
import { places } from "../../../data/places";
import { placeDetails } from "../../../data/place-details";
import type { MenuItem, PlaceItem } from "../../../lib/models";
import { placeInfoLabels } from "../lib/place-labels";

export default function PlaceInfo({ place, menu }: { place: PlaceItem; menu: MenuItem[] | null }) {
  const [showMore, setShowMore] = useState(false);
  const labels = placeInfoLabels(place);
  const fallback = places.some((item) => item.id === place.id && item.name === place.name)
    ? placeDetails[place.id]
    : undefined;
  const rows =
    menu === null
      ? (fallback?.menu.map(([name, description, price], index) => ({
          id: index,
          name,
          description,
          price,
          image: null,
        })) ?? [])
      : menu.map((item) => ({ ...item, price: item.price_vnd.toLocaleString("vi-VN") + "đ" }));
  return (
    <section className={`card info-card ${showMore ? "expanded" : ""}`}>
      <div className="card-title">
        <h2 className="detail-section-title">Thông tin quán</h2>
        <Badge sentiment={place.sentiment} />
      </div>
      {(place.description || fallback?.description) && (
        <p>{place.description || fallback?.description}</p>
      )}
      <dl className="info-list">
        <div>
          <dt>Giờ mở cửa</dt>
          <dd>
            <i className="open-dot" />
            {place.hours}
          </dd>
        </div>
        <div>
          <dt>Khoảng giá</dt>
          <dd>{place.price}</dd>
        </div>
        {place.phone?.trim() && (
          <div>
            <dt>Điện thoại</dt>
            <dd>{place.phone}</dd>
          </div>
        )}
        {labels.category && (
          <div>
            <dt>Loại quán</dt>
            <dd>{labels.category}</dd>
          </div>
        )}
        {labels.tags.length > 0 && (
          <div className="info-tags-row">
            <dt>Đặc điểm</dt>
            <dd>
              <ul className="info-tags" role="list">
                {labels.tags.map((tag) => (
                  <li className="info-tag" key={tag}>
                    {tag}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        )}
        {labels.amenities && (
          <div>
            <dt>Tiện ích</dt>
            <dd>{labels.amenities}</dd>
          </div>
        )}
      </dl>
      <div className="embedded-menu">
        <div className="menu-heading">
          <h3 className="detail-section-title">Thực đơn</h3>
          {showMore && <small>Giá có thể thay đổi tại quán</small>}
        </div>
        {rows.length === 0 && <p>Chưa có món trong thực đơn.</p>}
        {rows.length > 0 && !showMore && (
          <button className="show-more menu-collapsed" onClick={() => setShowMore(true)}>
            Xem thêm thực đơn <span>↓</span>
          </button>
        )}
        {rows.length > 0 && showMore && (
          <div className="menu-expanded">
            {rows.map((item) => (
              <div className="menu-row" key={item.id}>
                <div className="menu-row-details">
                  {item.image && (
                    <img
                      className="menu-item-image"
                      src={item.image}
                      alt={`Ảnh minh họa ${item.name}`}
                      loading="lazy"
                      width={72}
                      height={56}
                    />
                  )}
                  <span>
                    <b>{item.name}</b>
                    <small>{item.description}</small>
                  </span>
                </div>
                <strong>{item.price}</strong>
              </div>
            ))}
            <button className="show-more" onClick={() => setShowMore(false)}>
              Thu gọn thực đơn <span>↑</span>
            </button>
          </div>
        )}
      </div>
      <p className="mock-note">* Dữ liệu minh họa, chưa được xác minh thực tế.</p>
    </section>
  );
}
