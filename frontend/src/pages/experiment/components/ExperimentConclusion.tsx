// Hiển thị số mô hình, quy ước nhãn và cách dùng tập validation/test.
import type { ModelSummary } from "../../../lib/models";

export default function ExperimentConclusion({ models }: { models: ModelSummary[] }) {
  const families = [...new Set(models.map((model) => model.family.toUpperCase()))];
  return (
    <section className="card conclusion">
      <span className="section-kicker">GHI CHÚ THỰC NGHIỆM</span>
      <h2>
        {models.length} mô hình ({families.join(", ")})
      </h2>
      <p>
        Dùng tập validation để chọn siêu tham số theo Macro F1; tập test dùng đối chiếu cuối. Quy ước nhãn:
        0 = Tiêu cực, 1 = Tích cực, 2 = Trung lập.
      </p>
    </section>
  );
}
