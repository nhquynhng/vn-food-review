import { useState } from "react";
import type { Page } from "../../data/places";
import Icon from "../Icon";
import Logo from "./Logo";

export default function Header({
  page,
  setPage,
  onSearch,
}: {
  page: Page;
  setPage: (p: Page) => void;
  onSearch: (query: string) => void;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  return (
    <header className="header">
      <div className="nav-shell">
        <Logo onClick={() => setPage("discover")} />
        <nav
          id="main-navigation"
          aria-label="Điều hướng chính"
          className={mobileOpen ? "nav open" : "nav"}
        >
          <button
            className={page === "discover" || page === "detail" ? "active" : ""}
            onClick={() => {
              setPage("discover");
              setMobileOpen(false);
            }}
          >
            <Icon name="map" size={18} />
            Khám phá
          </button>
          <button
            className={page === "smart" ? "active" : ""}
            onClick={() => {
              setPage("smart");
              setMobileOpen(false);
            }}
          >
            <Icon name="sparkles" size={18} />
            Gợi ý thông minh
          </button>
          <button
            className={page === "dashboard" ? "active" : ""}
            onClick={() => {
              setPage("dashboard");
              setMobileOpen(false);
            }}
          >
            <Icon name="chart" size={18} />
            Dashboard
          </button>
          <button
            className={page === "ml" ? "active" : ""}
            onClick={() => {
              setPage("ml");
              setMobileOpen(false);
            }}
          >
            <Icon name="flask" size={18} />
            Thực nghiệm ML
          </button>
        </nav>
        <div className="header-actions">
          <form
            className="quick-search"
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              onSearch(query.trim());
            }}
          >
            <input
              aria-label="Tìm nhanh quán ăn"
              type="search"
              placeholder="Tìm nhanh quán ăn..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <button aria-label="Tìm kiếm">
              <Icon name="search" size={17} />
            </button>
          </form>
          <button
            className="menu-button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            aria-controls="main-navigation"
            aria-label={mobileOpen ? "Đóng menu" : "Mở menu"}
          >
            <Icon name="menu" />
          </button>
        </div>
      </div>
    </header>
  );
}
