import { useEffect, useState } from "react";
import { Header, Logo } from "./components/Layout";
import { places, type Page } from "./data/places";
import { defaultFilters } from "./lib/places";
import DiscoverPage from "./pages/DiscoverPage";
import DetailPage from "./pages/DetailPage";
import DashboardPage from "./pages/DashboardPage";
import MLPage from "./pages/MLPage";

function readRoute() {
  const hash = window.location.hash;
  const detail = hash.match(/^#\/place\/(\d+)(\?review=1)?$/);
  const place = detail && places.find((place) => place.id === Number(detail[1]));
  const page: Page = place
    ? "detail"
    : hash === "#/dashboard"
      ? "dashboard"
      : hash === "#/ml"
        ? "ml"
        : "discover";
  return { page, place: place || places[0], focusReview: Boolean(detail?.[2]) };
}

export default function App() {
  const [route, setRoute] = useState(readRoute);
  const [filters, setFilters] = useState({ ...defaultFilters });

  useEffect(() => {
    const onHashChange = () => {
      setRoute(readRoute());
      window.scrollTo({ top: 0, behavior: "instant" });
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  function navigate(page: Page) {
    window.location.hash = page === "discover" ? "/" : `/${page}`;
  }

  function openDetail(id: number, review = false) {
    window.location.hash = `/place/${id}${review ? "?review=1" : ""}`;
  }

  return (
    <>
      <Header
        page={route.page}
        setPage={navigate}
        query={filters.query}
        onSearch={(query) => {
          setFilters({ ...defaultFilters, query });
          if (route.page !== "discover") navigate("discover");
        }}
      />
      {route.page === "discover" && (
        <DiscoverPage
          filters={filters}
          setFilters={setFilters}
          onDetail={(id) => openDetail(id)}
          onWriteReview={(id) => openDetail(id, true)}
        />
      )}
      {route.page === "detail" && (
        <DetailPage
          key={route.place.id}
          place={route.place}
          back={() => navigate("discover")}
          focusReview={route.focusReview}
        />
      )}
      {route.page === "dashboard" && <DashboardPage />}
      {route.page === "ml" && <MLPage />}
      <footer className="footer">
        <Logo onClick={() => navigate("discover")} />
        <p>Prototype nghiên cứu ứng dụng Machine Learning vào khám phá ẩm thực Việt.</p>
        <span>© 2025 Vị Quê</span>
      </footer>
    </>
  );
}
