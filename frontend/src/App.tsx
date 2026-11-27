import { useEffect, useState } from "react";
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import { places, type Page } from "./data/places";
import { defaultFilters } from "./lib/places";
import ExplorePage from "./pages/explore/ExplorePage";
import DetailPage from "./pages/detail/DetailPage";
import DashboardPage from "./pages/dashboard/DashboardPage";
import ExperimentPage from "./pages/experiment/ExperimentPage";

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
        <ExplorePage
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
      {route.page === "ml" && <ExperimentPage />}
      <Footer onHome={() => navigate("discover")} />
    </>
  );
}
