import Icon from "../../../components/Icon";

const kpis = [
  ["store", "2.486", "Tổng số quán ăn", "+12%", "blue"],
  ["users", "34.820", "Tổng số đánh giá", "+18%", "red"],
  ["check", "81,4%", "Bình luận tích cực", "+3,2%", "green"],
  ["map", "42", "Tỉnh / thành có dữ liệu", "+5", "yellow"],
];

export default function SummaryCards() {
  return (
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
  );
}
