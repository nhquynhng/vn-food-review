// Gọi API số liệu theo bộ lọc và kết nối các biểu đồ trên dashboard.
import { useEffect, useState } from "react";
import { api, type DashboardData, type PlaceItem } from "../../lib/models";
import DashboardHeader from "./components/DashboardHeader";
import SentimentChart from "./components/SentimentChart";
import RankingChart from "./components/RankingChart";
import ReviewTrendChart from "./components/ReviewTrendChart";
import ProvinceChart from "./components/ProvinceChart";
import SummaryCards from "./components/SummaryCards";
import ReviewInsights from "./components/ReviewInsights";
import { defaultFilters, filterPlaces } from "../../lib/places";

// Tính ngày bắt đầu theo khoảng thời gian đã chọn để gửi vào API.
function dateFromMonths(months: number): string {
  if (!months) return "";
  const d = new Date();
  if (months < 0) d.setDate(d.getDate() - 30);
  else d.setMonth(d.getMonth() - months);
  return d.toISOString().slice(0, 10);
}

export default function DashboardPage({ onDetail }: { onDetail: (id: number) => void }) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [places, setPlaces] = useState<PlaceItem[]>([]);
  const [city, setCity] = useState("Toàn quốc");
  const [months, setMonths] = useState(12);
  const [query, setQuery] = useState("");
  const dateFrom = dateFromMonths(months);
  const scopedPlaces = filterPlaces(places, {
    ...defaultFilters,
    city: city === "Toàn quốc" ? defaultFilters.city : city,
    query,
  });

  // Tải danh sách quán cho bộ lọc và khối phân tích bình luận.
  useEffect(() => {
    api<PlaceItem[]>("/places")
      .then(setPlaces)
      .catch(() => {});
  }, []);

  // Gửi bộ lọc vào API dashboard, hủy request cũ khi tiêu chí thay đổi.
  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (city !== "Toàn quốc") params.set("city", city);
    if (query.trim()) params.set("q", query.trim());
    if (dateFrom) params.set("date_from", dateFrom);
    const qs = params.toString() ? `?${params.toString()}` : "";
    api<DashboardData>(`/analytics/dashboard${qs}`, { signal: controller.signal })
      .then(setData)
      .catch(() => {});
    return () => controller.abort();
  }, [city, dateFrom, query]);

  return (
    <main className="page-shell inner-page dashboard-page">
      <DashboardHeader
        places={places}
        city={city}
        onCityChange={setCity}
        months={months}
        onMonthsChange={setMonths}
        query={query}
        onQueryChange={setQuery}
        onReset={() => {
          setCity("Toàn quốc");
          setMonths(12);
          setQuery("");
        }}
      />
      <SummaryCards kpis={data?.kpis} activeModel={data?.active_model} />
      <div className="charts-grid">
        <ReviewTrendChart timeline={data?.timeline} />
        <SentimentChart sentiment={data?.sentiment} totalReviews={data?.kpis.total_reviews} />
      </div>
      <ReviewInsights places={scopedPlaces} dateFrom={dateFrom} onDetail={onDetail} />
      <div className="charts-grid ranking-grid">
        <RankingChart topPlaces={data?.top_places} onDetail={onDetail} />
        <ProvinceChart provinces={data?.provinces} />
      </div>
      <p className="data-note">
        * Dữ liệu quán và đánh giá khởi tạo là mô phỏng; nhãn cảm xúc được phân loại bằng mô hình{" "}
        {(data?.active_model || "svm").toUpperCase()}.
      </p>
    </main>
  );
}
