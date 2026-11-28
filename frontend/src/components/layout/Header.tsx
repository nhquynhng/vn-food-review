import { useState } from "react";
import type { Page } from "../../data/places";
import Icon from "../Icon";
import Logo from "./Logo";

export default function Header({
  page,
  setPage,
}: {
  page: Page;
  setPage: (p: Page) => void;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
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
