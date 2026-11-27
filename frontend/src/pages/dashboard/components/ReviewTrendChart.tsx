export default function ReviewTrendChart() {
  return (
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
  );
}
