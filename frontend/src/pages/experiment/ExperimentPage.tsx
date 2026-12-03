// Điều phối so sánh mô hình, xem báo cáo, dự đoán thử và đổi mô hình đang dùng.
import { useEffect, useState } from "react";
import { api, type Catalog, type ModelDetail, type Split } from "../../lib/models";
import ExperimentHero from "./components/ExperimentHero";
import DatasetSummary from "./components/DatasetSummary";
import PerformanceTable from "./components/PerformanceTable";
import ComparisonChart from "./components/ComparisonChart";
import ConfusionMatrix from "./components/ConfusionMatrix";
import ExperimentConclusion from "./components/ExperimentConclusion";
import PredictionForm from "./components/PredictionForm";

export default function ExperimentPage({ onModelSwitched }: { onModelSwitched?: () => void }) {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [error, setError] = useState("");
  const [family, setFamily] = useState("all");
  const [split, setSplit] = useState<Split>("test");
  const [selectedId, setSelectedId] = useState("");
  const [detail, setDetail] = useState<ModelDetail | null>(null);
  const [detailError, setDetailError] = useState("");
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [reload, setReload] = useState(0);
  const [switching, setSwitching] = useState(false);
  const [switchStatus, setSwitchStatus] = useState("");
  const [switchCounts, setSwitchCounts] = useState<Record<string, number> | null>(null);
  const [showSwitchDetails, setShowSwitchDetails] = useState(true);
  const [showEvalDetails, setShowEvalDetails] = useState(false);
  const [switchItems, setSwitchItems] = useState<
    { id: number; place_name: string; stars: number; content: string; raw_label: number; sentiment: string; confidence: number }[]
  >([]);
  const [switchFilter, setSwitchFilter] = useState("Tất cả");

  useEffect(() => {
    if (!switchStatus) return;
    const timer = setTimeout(() => setSwitchStatus(""), 6000);
    return () => clearTimeout(timer);
  }, [switchStatus]);

  // Tải danh mục mô hình và ưu tiên chọn mô hình backend đang dùng.
  useEffect(() => {
    const controller = new AbortController();
    setError("");
    setCatalog(null);
    api<Catalog>("/models", { signal: controller.signal })
      .then((data) => {
        setCatalog(data);
        setFamily("all");
        setSelectedId(data.active_model || data.models[0]?.id || "");
      })
      .catch((reason: Error) => {
        if (!controller.signal.aborted) setError(`Không tải được kết quả model. ${reason.message}`);
      });
    return () => controller.abort();
  }, [reload]);

  useEffect(() => {
    if (!switchStatus) return;
    const timer = setTimeout(() => setSwitchStatus(""), 6000);
    return () => clearTimeout(timer);
  }, [switchStatus]);

  // Lấy báo cáo riêng khi đổi mô hình và hủy request cũ nếu cần.
  useEffect(() => {
    if (!selectedId) return;
    const controller = new AbortController();
    setLoadingDetail(true);
    setDetail(null);
    setDetailError("");
    api<ModelDetail>(`/models/${encodeURIComponent(selectedId)}`, { signal: controller.signal })
      .then(setDetail)
      .catch((reason: Error) => {
        if (!controller.signal.aborted) setDetailError(reason.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingDetail(false);
      });
    return () => controller.abort();
  }, [selectedId]);

  const models = catalog?.models.filter((model) => family === "all" || model.family === family) ?? [];
  const selected = catalog?.models.find((model) => model.id === selectedId);

  // Lọc theo nhóm thuật toán và chọn lại mô hình nếu lựa chọn cũ bị loại.
  function changeFamily(value: string) {
    setFamily(value);
    const next = catalog?.models.filter((model) => value === "all" || model.family === value) ?? [];
    if (!next.some((model) => model.id === selectedId)) setSelectedId(next[0]?.id ?? "");
  }

  // Yêu cầu backend đổi mô hình và phân tích lại review, rồi làm mới dữ liệu dùng chung.
  async function applyModelAndReanalyze() {
    if (!selectedId) return;
    setSwitching(true);
    setSwitchStatus("");
    try {
      const res = await api<{
        active_model: string;
        updated_reviews: number;
        elapsed_seconds: number;
        sentiment_counts?: Record<string, number>;
        items?: { id: number; place_name: string; stars: number; content: string; raw_label: number; sentiment: string; confidence: number }[];
      }>("/models/switch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model_id: selectedId }),
      });
      setCatalog((prev) => (prev ? { ...prev, active_model: res.active_model } : prev));
      setSwitchItems(res.items ?? []);
      setSwitchCounts(res.sentiment_counts ?? null);
      setShowSwitchDetails(true);
      setSwitchFilter("Tất cả");
      setSwitchStatus(
        `Đã chuyển sang ${res.active_model.toUpperCase()} và phân tích lại ${res.updated_reviews} bình luận (${res.elapsed_seconds}s).`,
      );
      onModelSwitched?.();
    } catch (reason) {
      setSwitchStatus(reason instanceof Error ? reason.message : "Không thể đổi mô hình.");
    } finally {
      setSwitching(false);
    }
  }

  return (
    <main className="page-shell inner-page ml-page">
      <ExperimentHero />
      {!catalog && !error && (
        <p className="model-state" role="status">
          Đang tải kết quả từ backend…
        </p>
      )}
      {error && (
        <div className="model-state" role="alert">
          <p>{error}</p>
          <button type="button" onClick={() => setReload((value) => value + 1)}>
            Thử lại
          </button>
        </div>
      )}
      {catalog && !catalog.models.length && (
        <p className="model-state">Chưa có checkpoint. Thêm folder kết quả train và khởi động lại backend.</p>
      )}
      {selected && (
        <>
          <DatasetSummary model={selected} />
          <div className="model-toolbar">
            <label>
              Loại model{" "}
              <select value={family} onChange={(e) => changeFamily(e.target.value)}>
                <option value="all">Tất cả</option>
                {catalog?.families.map((name) => (
                  <option key={name} value={name}>
                    {name.toUpperCase()}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Tập đánh giá (Dataset){" "}
              <select value={split} onChange={(e) => setSplit(e.target.value as Split)}>
                <option value="validation">Validation</option>
                <option value="test">Test</option>
              </select>
            </label>
            <span className="model-caption">
              Đang dùng cho website: <b>{(catalog?.active_model || "svm").toUpperCase()}</b>
            </span>
          </div>
          {switchStatus && (
            <div
              role="status"
              style={{
                position: "fixed",
                bottom: 24,
                right: 24,
                zIndex: 999,
                background: "#0f172a",
                color: "#fff",
                padding: "12px 16px",
                borderRadius: 12,
                boxShadow: "0 12px 30px rgba(15,23,42,.25)",
                display: "flex",
                alignItems: "center",
                gap: 12,
                fontSize: 13,
                maxWidth: 420,
              }}
            >
              <span>{switchStatus}</span>
              <button
                type="button"
                aria-label="Đóng thông báo"
                onClick={() => setSwitchStatus("")}
                style={{ border: 0, background: "transparent", color: "#94a3b8", fontSize: 18, fontWeight: 700, cursor: "pointer", lineHeight: 1 }}
              >
                ×
              </button>
            </div>
          )}
          {catalog?.issues.map((issue) => (
            <p role="status" className="model-caption" key={issue}>
              {issue}
            </p>
          ))}
          <div className="ml-grid">
            <div style={{ gridColumn: "1 / -1", display: "grid", gap: 16 }}>
              <PerformanceTable
                models={models}
                split={split}
                selectedId={selectedId}
                onSelect={setSelectedId}
                showDetails={showEvalDetails}
                onToggleDetails={() => setShowEvalDetails((v) => !v)}
              />
              {showEvalDetails && (
                <div className="ml-grid">
                  <ComparisonChart models={models} split={split} />
                  <ConfusionMatrix
                    detail={detail}
                    models={models}
                    split={split}
                    selectedId={selectedId}
                    onSelect={setSelectedId}
                    loading={loadingDetail}
                    error={detailError}
                  />
                </div>
              )}
            </div>
            <PredictionForm key={selected.id} model={selected} />
            <section className="card" style={{ padding: 23, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 16 }}>
              <div>
                <span className="section-kicker">DỮ LIỆU HỆ THỐNG (DATABASE SQLITE)</span>
                <h2 style={{ margin: "6px 0 8px", fontSize: 18 }}>Áp dụng mô hình lên bình luận website</h2>
                <p className="model-caption">
                  Đang dùng cho website: <b>{(catalog?.active_model || "svm").toUpperCase()}</b>. Dùng <b>{selected.id.toUpperCase()}</b> để phân tích lại toàn bộ bình luận đang lưu trong database (riêng biệt với Validation / Test).
                </p>
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                <button
                  type="button"
                  className="primary-button"
                  disabled={switching || !selected.inference_available}
                  onClick={applyModelAndReanalyze}
                >
                  {switching ? "Đang phân tích lại…" : `Áp dụng ${selected.id.toUpperCase()} & chạy lại phân tích`}
                </button>
                {switchItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowSwitchDetails((v) => !v)}
                    style={{ border: "1px solid #dce7eb", background: "#fff", borderRadius: 9, padding: "8px 14px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}
                  >
                    {showSwitchDetails ? "Ẩn chi tiết" : "Xem chi tiết"}
                  </button>
                )}
              </div>
            </section>
            {showSwitchDetails && switchItems.length > 0 && (() => {
              const total = switchItems.length;
              const pos = switchCounts?.["Tích cực"] ?? 0;
              const neu = switchCounts?.["Trung lập"] ?? 0;
              const neg = switchCounts?.["Tiêu cực"] ?? 0;
              const posPct = Math.round((100 * pos) / total);
              const neuPct = Math.round((100 * neu) / total);
              const negPct = Math.max(0, 100 - posPct - neuPct);
              const filtered = switchItems.filter((i) => switchFilter === "Tất cả" || i.sentiment === switchFilter);
              return (
                <section className="card" style={{ gridColumn: "1 / -1", padding: 22 }}>
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16, marginBottom: 16 }}>
                    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 24 }}>
                      <div
                        style={{
                          width: 112,
                          height: 112,
                          borderRadius: "50%",
                          background: `conic-gradient(#22c55e 0 ${posPct}%, #ffc928 ${posPct}% ${posPct + neuPct}%, #f44336 0)`,
                          display: "grid",
                          placeItems: "center",
                          flex: "none",
                        }}
                      >
                        <div style={{ width: 68, height: 68, borderRadius: "50%", background: "#fff", display: "grid", placeItems: "center", fontWeight: 700, fontSize: 13 }}>
                          {total}
                        </div>
                      </div>
                      <div style={{ display: "grid", gap: 6, fontSize: 13 }}>
                        <span><b style={{ color: "#16a34a" }}>● Tích cực:</b> {pos} ({posPct}%)</span>
                        <span><b style={{ color: "#ca8a04" }}>● Trung lập:</b> {neu} ({neuPct}%)</span>
                        <span><b style={{ color: "#dc2626" }}>● Tiêu cực:</b> {neg} ({negPct}%)</span>
                      </div>
                    </div>
                    <select
                      aria-label="Lọc kết quả phân tích lại"
                      value={switchFilter}
                      onChange={(e) => setSwitchFilter(e.target.value)}
                      style={{ padding: "6px 10px", border: "1px solid #dce7eb", borderRadius: 8 }}
                    >
                      <option value="Tất cả">Tất cả ({total})</option>
                      <option value="Tích cực">Tích cực ({pos})</option>
                      <option value="Trung lập">Trung lập ({neu})</option>
                      <option value="Tiêu cực">Tiêu cực ({neg})</option>
                    </select>
                  </div>
                  <div className="table-wrap" style={{ maxHeight: 300, overflowY: "auto" }}>
                    <table>
                      <thead>
                        <tr>
                          <th>Quán</th>
                          <th>Nội dung bình luận</th>
                          <th>Sao</th>
                          <th>Nhãn dự đoán</th>
                          <th>Độ tin cậy</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map((item) => (
                          <tr key={item.id}>
                            <td>{item.place_name}</td>
                            <td>{item.content}</td>
                            <td>{item.stars}★</td>
                            <td>
                              <b>{item.sentiment}</b> ({item.raw_label})
                            </td>
                            <td>{Math.round(item.confidence * 100)}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              );
            })()}
            <ExperimentConclusion models={models} />
          </div>
        </>
      )}
    </main>
  );
}
