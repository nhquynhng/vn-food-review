import { useCallback, useEffect, useRef, useState } from "react";
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import { places as fallbackPlaces, type Page } from "./data/places";
import { api, type PlaceItem } from "./lib/models";
import { defaultFilters } from "./lib/places";
import ExplorePage from "./pages/explore/ExplorePage";
import DetailPage from "./pages/detail/DetailPage";
import DashboardPage from "./pages/dashboard/DashboardPage";
import ExperimentPage from "./pages/experiment/ExperimentPage";
import SmartPage from "./pages/smart/SmartPage";

function readRoute(placesList: PlaceItem[]) {
  const hash = window.location.hash;
  const detail = hash.match(/^#\/place\/(\d+)(\?review=1)?$/);
  const mapPlaceId = Number(hash.match(/^#\/map\/(\d+)$/)?.[1]) || undefined;
  const place = detail && placesList.find((item) => item.id === Number(detail[1]));
  const page: Page = place
    ? "detail"
    : hash === "#/dashboard"
      ? "dashboard"
      : hash === "#/smart"
        ? "smart"
        : hash === "#/ml"
          ? "ml"
          : "discover";
  return { page, place: place || placesList[0], focusReview: Boolean(detail?.[2]), mapPlaceId };
}

export default function App() {
  const [placesList, setPlacesList] = useState<PlaceItem[]>(fallbackPlaces);
  const [route, setRoute] = useState(() => readRoute(fallbackPlaces));
  const [filters, setFilters] = useState({ ...defaultFilters });
  const scrollToSearch = useRef(false);

  const refreshPlaces = useCallback(() => {
    api<PlaceItem[]>("/places")
      .then((data) => {
        if (data.length) {
          setPlacesList(data);
          setRoute(readRoute(data));
        }
      })
      .catch(() => {
        // Giữ fallbackPlaces nếu backend chưa chạy
      });
  }, []);

  useEffect(() => {
    refreshPlaces();
  }, [refreshPlaces]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(readRoute(placesList));
      window.scrollTo({ top: 0, behavior: "instant" });
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [placesList]);

  useEffect(() => {
    if (!scrollToSearch.current || route.page !== "discover") return;
    scrollToSearch.current = false;
    document.getElementById("explore-filters")?.scrollIntoView();
  }, [route.page, filters]);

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
        onSearch={(query) => {
          scrollToSearch.current = true;
          setFilters({ ...defaultFilters, query });
          if (route.page !== "discover") navigate("discover");
        }}
      />
      {route.page === "discover" && (
        <ExplorePage
          placesList={placesList}
          filters={filters}
          setFilters={setFilters}
          mapPlaceId={route.mapPlaceId}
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
          onReviewCreated={refreshPlaces}
        />
      )}
      {route.page === "smart" && (
        <SmartPage
          places={placesList}
          onDetail={openDetail}
          onMap={(id) => {
            setFilters({ ...defaultFilters });
            window.location.hash = `/map/${id}`;
          }}
        />
      )}
      {route.page === "dashboard" && <DashboardPage onDetail={openDetail} />}
      {route.page === "ml" && <ExperimentPage onModelSwitched={refreshPlaces} />}
      <Footer onHome={() => navigate("discover")} />
    </>
  );
}
