// Hiển thị chân trang và nút quay về trang khám phá.
import Logo from "./Logo";

export default function Footer({ onHome }: { onHome: () => void }) {
  return (
    <footer className="footer">
      <Logo onClick={onHome} />
      <span>© 2025 Vị Quê</span>
    </footer>
  );
}
