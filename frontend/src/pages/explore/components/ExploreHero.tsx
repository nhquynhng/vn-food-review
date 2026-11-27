import { images } from "../../../data/places";

export default function ExploreHero() {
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
        <p>Tìm những quán ăn được yêu thích qua hàng nghìn đánh giá thực tế.</p>
        <div className="hero-proof">
          <span>
            <b>2.480+</b>
            <small>Quán ăn</small>
          </span>
          <span>
            <b>34K+</b>
            <small>Đánh giá</small>
          </span>
          <span>
            <b>42</b>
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
