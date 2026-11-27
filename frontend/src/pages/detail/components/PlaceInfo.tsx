import { useState } from "react";
import Badge from "../../../components/Badge";
import { places } from "../../../data/places";
import { placeDetails } from "../../../data/place-details";

export default function PlaceInfo({ place }: { place: (typeof places)[number] }) {
  const [showMore, setShowMore] = useState(false);
  const details = placeDetails[place.id];
  return (
    <section className={`card info-card ${showMore ? "expanded" : ""}`}>
      <div className="card-title">
        <h2 className="detail-section-title">Thông tin quán</h2>
        <Badge sentiment={place.sentiment} />
      </div>
      <p>{details.description}</p>
      <div className="info-list">
        <span>
          <b>Giờ mở cửa</b>
          <i className="open-dot" />
          {place.hours}
        </span>
        <span>
          <b>Khoảng giá</b>
          {place.price}
        </span>
        <span>
          <b>Phù hợp</b>Gia đình, nhóm bạn
        </span>
      </div>
      <div className="embedded-menu">
        <div className="menu-heading">
          <h3 className="detail-section-title">Thực đơn</h3>
          {showMore && <small>Giá có thể thay đổi tại quán</small>}
        </div>
        {!showMore && (
          <button className="show-more menu-collapsed" onClick={() => setShowMore(true)}>
            Xem thêm thực đơn <span>↓</span>
          </button>
        )}
        {showMore && (
          <div className="menu-expanded">
            {details.menu.map((x) => (
              <div className="menu-row" key={x[0]}>
                <span>
                  <b>{x[0]}</b>
                  <small>{x[1]}</small>
                </span>
                <strong>{x[2]}</strong>
              </div>
            ))}
            <div className="shop-description">
              <h4>Mô tả thêm</h4>
              <p>
                Quán có khu vực ngồi trong nhà và ven sông, nhận phục vụ nhóm đông. Món có thể điều
                chỉnh độ cay; vui lòng báo trước với nhân viên khi gọi món.
              </p>
              <div>
                <span>Phục vụ tại chỗ</span>
                <span>Có chỗ đậu xe</span>
                <span>Phù hợp trẻ em</span>
              </div>
            </div>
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
