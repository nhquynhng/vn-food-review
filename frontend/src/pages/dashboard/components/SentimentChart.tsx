export default function SentimentChart() {
  return (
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
  );
}
