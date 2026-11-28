import logoImage from "../../assets/foodinsight-logo.png";

export default function Logo({ onClick }: { onClick: () => void }) {
  return (
    <button className="logo" onClick={onClick} aria-label="Về trang khám phá">
      <img className="logo-mark" src={logoImage} alt="" width={48} height={50} />
      <span>
        <b>Bản đồ ẩm thực</b>
        <small>Khám phá ẩm thực Việt</small>
      </span>
    </button>
  );
}
