import { useEffect, useState } from "react";
import { api, type Catalog, type ModelDetail, type Split } from "../../lib/models";
import ExperimentHero from "./components/ExperimentHero";
import DatasetSummary from "./components/DatasetSummary";
import PerformanceTable from "./components/PerformanceTable";
import ComparisonChart from "./components/ComparisonChart";
import ConfusionMatrix from "./components/ConfusionMatrix";
import ExperimentConclusion from "./components/ExperimentConclusion";
import TrainingHistory from "./components/TrainingHistory";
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

  function changeFamily(value: string) {
    setFamily(value);
    const next = catalog?.models.filter((model) => value === "all" || model.family === value) ?? [];
    if (!next.some((model) => model.id === selectedId)) setSelectedId(next[0]?.id ?? "");
  }

  async function applyModelAndReanalyze() {
    if (!selectedId) return;
    setSwitching(true);
    setSwitchStatus("");
    try {
      const res = await api<{ active_model: string; updated_reviews: number; elapsed_seconds: number }>(
        "/models/switch",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ model_id: selectedId }),
        },
      );
      setCatalog((prev) => (prev ? { ...prev, active_model: res.active_model } : prev));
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
              Tập đánh giá{" "}
              <select value={split} onChange={(e) => setSplit(e.target.value as Split)}>
                <option value="validation">Validation</option>
                <option value="test">Test</option>
              </select>
            </label>
            <span className="model-caption">
              Đang dùng cho hệ thống: <b>{(catalog?.active_model || "svm").toUpperCase()}</b>
            </span>
            <button
              type="button"
              className="primary-button"
              disabled={switching || !selected.inference_available}
              onClick={applyModelAndReanalyze}
            >
              {switching ? "Đang phân tích lại…" : `Áp dụng ${selected.id.toUpperCase()} & chạy lại phân tích`}
            </button>
          </div>
          {switchStatus && (
            <p role="status" className="prediction-result">
              {switchStatus}
            </p>
          )}
          {catalog?.issues.map((issue) => (
            <p role="status" className="model-caption" key={issue}>
              {issue}
            </p>
          ))}
          <div className="ml-grid">
            <PerformanceTable models={models} split={split} selectedId={selectedId} onSelect={setSelectedId} />
            <ComparisonChart models={models} split={split} />
            <TrainingHistory detail={detail} />
            <ConfusionMatrix
              detail={detail}
              models={models}
              split={split}
              selectedId={selectedId}
              onSelect={setSelectedId}
              loading={loadingDetail}
              error={detailError}
            />
            <PredictionForm key={selected.id} model={selected} />
            <ExperimentConclusion models={models} />
          </div>
        </>
      )}
    </main>
  );
}
