// Hiển thị phần giới thiệu của trang thực nghiệm mô hình.
import Icon from "../../../components/Icon";

export default function ExperimentHero() {
  return (
    <section className="ml-hero">
      <div>
        <span className="section-kicker">THỰC NGHIỆM MACHINE LEARNING</span>
        <h1>
          Đánh giá hiệu quả mô hình
          <br />
          <em>phân loại cảm xúc</em>
        </h1>
        <p>So sánh các thuật toán Machine Learning trên tập dữ liệu đánh giá quán ăn tiếng Việt.</p>
      </div>
      <div className="ml-illustration">
        <Icon name="flask" size={54} />
        <span className="node n1">+</span>
        <span className="node n2">01</span>
        <span className="node n3">Aa</span>
      </div>
    </section>
  );
}
