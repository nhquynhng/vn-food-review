// Hiển thị các chỉ số tổng quan và mô hình đang dùng trên dashboard.
import Icon from "../../../components/Icon";
import type { DashboardData } from "../../../lib/models";

export default function SummaryCards({
  kpis,
  activeModel,
}: {
  kpis?: DashboardData["kpis"];
  activeModel?: string;
}) {
  const cards = [
    ["store", String(kpis?.total_places ?? 6), "Tổng số quán ăn", "Dữ liệu demo", "blue"],
    ["users", (kpis?.total_reviews ?? 36).toLocaleString("vi-VN"), "Tổng số đánh giá", `Model ${(activeModel || "svm").toUpperCase()}`, "red"],
    ["check", `${(kpis?.positive_rate ?? 0).toLocaleString("vi-VN")}%`, "Bình luận tích cực", "Theo ML active", "green"],
    ["map", String(kpis?.province_count ?? 5), "Tỉnh / thành có dữ liệu", "Việt Nam", "yellow"],
  ];

  return (
    <div className="kpi-grid">
      {cards.map((k) => (
        <article className="card kpi" key={k[2]}>
          <span className={`kpi-icon ${k[4]}`}>
            <Icon name={k[0]} />
          </span>
          <div>
            <small>{k[2]}</small>
            <strong>{k[1]}</strong>
            <p>
              <b>{k[3]}</b>
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}
