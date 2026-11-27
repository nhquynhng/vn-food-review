import Icon from "../../../components/Icon";
import type { ModelSummary } from "../../../lib/models";

export default function ExperimentConclusion({ models }: { models: ModelSummary[] }) {
  const families = [...new Set(models.map((model) => model.family.toUpperCase()))];
  return <section className="card conclusion"><span className="conclusion-icon"><Icon name="check" size={25} /></span><div>
    <span className="section-kicker">KẾT QUẢ THỰC NGHIỆM</span><h2>{models.length} checkpoint từ {families.join(", ")}</h2>
    <p>Tất cả cấu hình và epoch đã nhập đều được giữ trong bảng. Dùng validation để chọn cấu hình; test dùng đối chiếu cuối. Dataset chưa có bảng tên nhãn chính thức nên giao diện hiển thị mã nhãn 0, 1, 2.</p>
  </div></section>;
}
