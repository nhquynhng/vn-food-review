// Hiển thị phần giới thiệu trang khám phá và thông tin tổng quan từ danh sách quán.
import { images } from "../../../data/places";
import type { PlaceItem } from "../../../lib/models";
import { normalizeCityName } from "../../../lib/vietnam-address";

export default function ExploreHero({ places }: { places: PlaceItem[] }) {
  const reviews = places.reduce((total, place) => total + place.reviews, 0);
  const cities = new Set(
    places.map((place) => normalizeCityName(place.location.split(",").at(-1) ?? "")),
  );
  return (
    <section className="hero">
      <div className="hero-copy">
        <span className="hero-kicker">
          <i />
          Ẩm thực Việt, qua góc nhìn cộng đồng
        </span>
        <h1>
          Khám phá <em>hương vị</em>
          <br />
          Việt Nam
        </h1>
        <p>Tìm những quán ăn được yêu thích qua dữ liệu đánh giá của thực khách.</p>
        <div className="hero-proof">
          <span>
            <b>{places.length.toLocaleString("vi-VN")}</b>
            <small>Quán ăn</small>
          </span>
          <span>
            <b>{reviews.toLocaleString("vi-VN")}</b>
            <small>Đánh giá</small>
          </span>
          <span>
            <b>{cities.size}</b>
            <small>Tỉnh thành</small>
          </span>
        </div>
      </div>
      <div className="hero-visual">
        <img src={images.hero} alt="Mâm món Việt bên sông" />
        <span className="food-tag tag-one">Bánh xèo giòn rụm</span>
        <span className="food-tag tag-two">Hương vị quê nhà</span>
      </div>
    </section>
  );
}
