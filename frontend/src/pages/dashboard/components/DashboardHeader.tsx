import Icon from "../../../components/Icon";

export default function DashboardHeader() {
  return (
    <section className="page-intro">
      <div>
        <span className="section-kicker">TỔNG QUAN DỮ LIỆU</span>
        <h1>Ẩm thực Việt qua những con số</h1>
        <p>Khám phá xu hướng đánh giá và cảm xúc của thực khách trên toàn quốc.</p>
      </div>
      <div className="dashboard-filters">
        <button>
          <Icon name="map" size={17} />
          Toàn quốc <Icon name="chevron" size={16} />
        </button>
        <button>
          <Icon name="calendar" size={17} />
          12 tháng qua <Icon name="chevron" size={16} />
        </button>
      </div>
    </section>
  );
}
