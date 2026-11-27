import DashboardHeader from "./components/DashboardHeader";
import SentimentChart from "./components/SentimentChart";
import RankingChart from "./components/RankingChart";
import ReviewTrendChart from "./components/ReviewTrendChart";
import ProvinceChart from "./components/ProvinceChart";
import SummaryCards from "./components/SummaryCards";

export default function DashboardPage() {
  return (
    <main className="page-shell inner-page dashboard-page">
      <DashboardHeader />
      <SummaryCards />
      <div className="charts-grid">
        <SentimentChart />
        <RankingChart />
        <ReviewTrendChart />
        <ProvinceChart />
      </div>
      <p className="data-note">
        * Toàn bộ số liệu trên trang là dữ liệu mô phỏng phục vụ thiết kế giao diện.
      </p>
    </main>
  );
}
