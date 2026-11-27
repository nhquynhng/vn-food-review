import Logo from "./Logo";

export default function Footer({ onHome }: { onHome: () => void }) {
  return (
    <footer className="footer">
      <Logo onClick={onHome} />
      <p>Prototype nghiên cứu ứng dụng Machine Learning vào khám phá ẩm thực Việt.</p>
      <span>© 2025 Vị Quê</span>
    </footer>
  );
}
