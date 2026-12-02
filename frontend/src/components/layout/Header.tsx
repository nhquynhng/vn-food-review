// Hiển thị thanh điều hướng và nút menu dùng chung.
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
    </header>
  );
}
