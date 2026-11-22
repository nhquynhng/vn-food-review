import { useState } from "react";
import type { Page, Sentiment } from "../data/places";

export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, React.ReactNode> = {
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    pin: (
      <>
        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    star: <path d="m12 2.5 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.1l6.2-.9Z" />,
    chart: (
      <>
        <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
      </>
    ),
    flask: (
      <>
        <path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3" />
        <path d="M7.5 15h9" />
      </>
    ),
    map: (
      <>
        <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Z" />
        <path d="M9 3v15M15 6v15" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h14M14 7l5 5-5 5" />
      </>
    ),
    reset: (
      <>
        <path d="M20 11a8 8 0 1 0-2.3 5.7" />
        <path d="M20 4v7h-7" />
      </>
    ),
    chevron: <path d="m8 10 4 4 4-4" />,
    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" />
      </>
    ),
    store: (
      <>
        <path d="M3 9h18l-2-6H5Z" />
        <path d="M5 9v12h14V9M9 21v-6h6v6" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    menu: (
      <>
        <path d="M4 7h16M4 12h16M4 17h16" />
      </>
    ),
  };
  return (
    <svg
      className="icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

export function Logo({ onClick }: { onClick: () => void }) {
  return (
    <button className="logo" onClick={onClick} aria-label="Về trang khám phá">
      <span className="logo-mark">
        <span className="sun" />
        <span className="wave">≈</span>
      </span>
      <span>
        <b>Bản đồ ẩm thực</b>
        <small>Khám phá ẩm thực Việt</small>
      </span>
    </button>
  );
}

export function Header({
  page,
  setPage,
  query,
  onSearch,
}: {
  page: Page;
  setPage: (p: Page) => void;
  query: string;
  onSearch: (query: string) => void;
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
          <label className="quick-search">
            <Icon name="search" size={18} />
            <input
              aria-label="Tìm nhanh quán ăn"
              value={query}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Tìm nhanh quán ăn..."
            />
          </label>
          <span className="avatar grid place-items-center" aria-label="Người dùng demo AN">
            AN
          </span>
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

export function Badge({ sentiment }: { sentiment: Sentiment }) {
  return (
    <span
      className={`badge ${sentiment === "Tích cực" ? "positive" : sentiment === "Trung lập" ? "neutral" : "negative"}`}
    >
      <span />
      {sentiment}
    </span>
  );
}
