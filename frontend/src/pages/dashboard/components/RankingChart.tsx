export default function RankingChart() {
  return (
    <section className="card chart-card ranking-card">
      <div className="card-title">
        <div>
          <span className="section-kicker">XẾP HẠNG</span>
          <h2>Top quán có phản hồi tích cực</h2>
        </div>
        <button>Xuất dữ liệu</button>
      </div>
      <div className="horizontal-chart">
        {["Hủ Tiếu Bờ Kè", "Phở Phố Cổ", "Bún Bò Mệ Kéo", "Bánh Xèo Cô Út", "Cơm Tấm Sài Gòn"].map(
          (n, i) => (
            <div key={n}>
              <span>{n}</span>
              <div>
                <i style={{ width: `${92 - i * 5}%` }} />
                <b>{92 - i * 5}%</b>
              </div>
            </div>
          ),
        )}
      </div>
    </section>
  );
}
