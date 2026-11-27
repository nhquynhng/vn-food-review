export default function ProvinceChart() {
  const bars = [88, 82, 78, 74, 68, 64, 59, 53];
  return (
    <section className="card chart-card province-card">
      <div className="card-title">
        <div>
          <span className="section-kicker">KHU VỰC</span>
          <h2>Điểm trung bình theo tỉnh thành</h2>
        </div>
      </div>
      <div className="vertical-chart">
        {["Huế", "Cần Thơ", "Hà Nội", "Đà Nẵng", "TP.HCM", "Đà Lạt", "Hải Phòng", "Nha Trang"].map(
          (n, i) => (
            <div key={n}>
              <b>{(4.9 - i * 0.11).toFixed(1)}</b>
              <i style={{ height: `${bars[i]}%` }} />
              <span>{n}</span>
            </div>
          ),
        )}
      </div>
    </section>
  );
}
