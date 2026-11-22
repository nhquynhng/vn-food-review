import { Icon } from "../components/Layout";

const kpis = [
  ["store", "2.486", "Tổng số quán ăn", "+12%", "blue"],
  ["users", "34.820", "Tổng số đánh giá", "+18%", "red"],
  ["check", "81,4%", "Bình luận tích cực", "+3,2%", "green"],
  ["map", "42", "Tỉnh / thành có dữ liệu", "+5", "yellow"],
];

export default function DashboardPage() {
  const bars = [88, 82, 78, 74, 68, 64, 59, 53];
  return (
    <main className="page-shell inner-page dashboard-page">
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
      <div className="kpi-grid">
        {kpis.map((k) => (
          <article className="card kpi" key={k[2]}>
            <span className={`kpi-icon ${k[4]}`}>
              <Icon name={k[0]} />
            </span>
            <div>
              <small>{k[2]}</small>
              <strong>{k[1]}</strong>
              <p>
                <b>{k[3]}</b> so với kỳ trước
              </p>
            </div>
          </article>
        ))}
      </div>
      <div className="charts-grid">
        <section className="card chart-card donut-chart-card">
          <div className="card-title">
            <div>
              <span className="section-kicker">CẢM XÚC</span>
              <h2>Phân bố đánh giá</h2>
            </div>
            <button>•••</button>
          </div>
          <div className="big-donut">
            <div>
              <b>34.820</b>
              <small>Tổng đánh giá</small>
            </div>
          </div>
          <div className="chart-legend">
            <span>
              <i className="green" />
              Tích cực <b>81,4%</b>
            </span>
            <span>
              <i className="yellow" />
              Trung lập <b>12,8%</b>
            </span>
            <span>
              <i className="red" />
              Tiêu cực <b>5,8%</b>
            </span>
          </div>
        </section>
        <section className="card chart-card ranking-card">
          <div className="card-title">
            <div>
              <span className="section-kicker">XẾP HẠNG</span>
              <h2>Top quán có phản hồi tích cực</h2>
            </div>
            <button>Xuất dữ liệu</button>
          </div>
          <div className="horizontal-chart">
            {[
              "Hủ Tiếu Bờ Kè",
              "Phở Phố Cổ",
              "Bún Bò Mệ Kéo",
              "Bánh Xèo Cô Út",
              "Cơm Tấm Sài Gòn",
            ].map((n, i) => (
              <div key={n}>
                <span>{n}</span>
                <div>
                  <i style={{ width: `${92 - i * 5}%` }} />
                  <b>{92 - i * 5}%</b>
                </div>
              </div>
            ))}
          </div>
        </section>
        <section className="card chart-card line-card">
          <div className="card-title">
            <div>
              <span className="section-kicker">XU HƯỚNG</span>
              <h2>Lượng đánh giá theo thời gian</h2>
            </div>
            <span className="chart-note">
              <i />
              Lượt đánh giá
            </span>
          </div>
          <div className="line-chart">
            <div className="y-labels">
              <span>4K</span>
              <span>3K</span>
              <span>2K</span>
              <span>1K</span>
              <span>0</span>
            </div>
            <svg viewBox="0 0 700 230" preserveAspectRatio="none">
              <defs>
                <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#0EA5E9" stopOpacity=".3" />
                  <stop offset="1" stopColor="#0EA5E9" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                className="area"
                d="M0 190C80 175 95 140 160 150S245 90 315 110 390 60 460 80 540 25 600 55 660 25 700 22V230H0Z"
              />
              <path
                className="line"
                d="M0 190C80 175 95 140 160 150S245 90 315 110 390 60 460 80 540 25 600 55 660 25 700 22"
              />
            </svg>
            <div className="x-labels">
              <span>T1</span>
              <span>T3</span>
              <span>T5</span>
              <span>T7</span>
              <span>T9</span>
              <span>T11</span>
              <span>T12</span>
            </div>
          </div>
        </section>
        <section className="card chart-card province-card">
          <div className="card-title">
            <div>
              <span className="section-kicker">KHU VỰC</span>
              <h2>Điểm trung bình theo tỉnh thành</h2>
            </div>
          </div>
          <div className="vertical-chart">
            {[
              "Huế",
              "Cần Thơ",
              "Hà Nội",
              "Đà Nẵng",
              "TP.HCM",
              "Đà Lạt",
              "Hải Phòng",
              "Nha Trang",
            ].map((n, i) => (
              <div key={n}>
                <b>{(4.9 - i * 0.11).toFixed(1)}</b>
                <i style={{ height: `${bars[i]}%` }} />
                <span>{n}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
      <p className="data-note">
        * Toàn bộ số liệu trên trang là dữ liệu mô phỏng phục vụ thiết kế giao diện.
      </p>
    </main>
  );
}
