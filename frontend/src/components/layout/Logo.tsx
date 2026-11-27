export default function Logo({ onClick }: { onClick: () => void }) {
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
