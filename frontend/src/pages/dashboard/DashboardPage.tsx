import { useEffect, useState } from "react";
import { api, type DashboardData, type PlaceItem } from "../../lib/models";
import DashboardHeader from "./components/DashboardHeader";
import SentimentChart from "./components/SentimentChart";
import RankingChart from "./components/RankingChart";
import ReviewTrendChart from "./components/ReviewTrendChart";
import ProvinceChart from "./components/ProvinceChart";
import SummaryCards from "./components/SummaryCards";

function dateFromMonths(months: number): string {
  if (!months) return "";
  const d = new Date();
  d.setMonth(d.getMonth() - months);
  return d.toISOString().slice(0, 10);
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [places, setPlaces] = useState<PlaceItem[]>([]);
  const [city, setCity] = useState("Toàn quốc");
  const [months, setMonths] = useState(12);
  const [query, setQuery] = useState("");

  useEffect(() => {
    api<PlaceItem[]>("/places").then(setPlaces).catch(() => {});
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (city !== "Toàn quốc") params.set("city", city);
    if (query.trim()) params.set("q", query.trim());
    const df = dateFromMonths(months);
    if (df) params.set("date_from", df);
    const qs = params.toString() ? `?${params.toString()}` : "";
    api<DashboardData>(`/analytics/dashboard${qs}`, { signal: controller.signal })
      .then(setData)
      .catch(() => {});
    return () => controller.abort();
  }, [city, months, query]);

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
      />
      <SummaryCards kpis={data?.kpis} activeModel={data?.active_model} />
      <div className="charts-grid">
        <SentimentChart sentiment={data?.sentiment} totalReviews={data?.kpis.total_reviews} />
        <RankingChart topPlaces={data?.top_places} />
        <ReviewTrendChart timeline={data?.timeline} />
        <ProvinceChart provinces={data?.provinces} />
      </div>
      <p className="data-note">
        * Dữ liệu quán và đánh giá khởi tạo là mô phỏng; nhãn cảm xúc được phân loại bằng mô hình{" "}
        {(data?.active_model || "svm").toUpperCase()}.
      </p>
    </main>
  );
}
