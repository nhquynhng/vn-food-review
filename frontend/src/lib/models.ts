// Định nghĩa kiểu dữ liệu API và hàm gọi backend dùng chung.
export type Split = "validation" | "test";
export type Metrics = Record<string, number | null>;
export interface ModelSummary {
  id: string;
  name: string;
  family: string;
  config: Record<string, number | string>;
  labels: number[];
  dataset_rows: Record<string, number>;
  validation_metrics: Metrics;
  test_metrics: Metrics;
  inference_available: boolean;
  inference_note: string | null;
}
export interface Evaluation {
  metrics: Metrics;
  confusion_matrix: number[][] | null;
  sample_count: number | null;
  per_label: Record<string, Record<string, number>>;
  artifacts: Record<string, string>;
}
export interface ModelDetail extends ModelSummary {
  cross_validation?: { folds: number } | null;
  evaluations: Record<Split, Evaluation>;
  history: { model_id: string; epoch: number; train_loss: number | null; val_loss: number | null; validation_f1: number | null }[];
}
export interface Catalog { models: ModelSummary[]; families: string[]; issues: string[]; active_model?: string }
export interface PlaceItem {
  id: number;
  name: string;
  location: string;
  address?: string | null;
  description?: string | null;
  phone?: string | null;
  category?: string | null;
  tags?: string | null;
  amenities?: string | null;
  rating: number;
  reviews: number;
  positive: number;
  neutral?: number;
  negative?: number;
  popularity_score?: number;
  popularity_level?: string;
  price: string;
  hours: string;
  sentiment: "Tích cực" | "Trung lập" | "Tiêu cực";
  image: string;
  x: number;
  y: number;
  latitude: number;
  longitude: number;
}
export interface MenuItem {
  id: number;
  name: string;
  description: string | null;
  price_vnd: number;
  image: string | null;
  sort_order: number;
}
export interface DashboardData {
  active_model: string;
  kpis: { total_places: number; total_reviews: number; positive_rate: number; province_count: number };
  sentiment: { positive: number; neutral: number; negative: number; positive_pct: number; neutral_pct: number; negative_pct: number };
  top_places: PlaceItem[];
  timeline: { month: string; count: number }[];
  provinces: { name: string; avg_rating: number }[];
}
export interface PredictionResult {
  model_id: string;
  predictions: { label: number; sentiment?: string; confidence: number | null; probabilities: Record<string, number> }[];
  prediction_seconds: number;
  error: string | null;
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "/api/v1").replace(/\/$/, "");

// Gọi fetch với URL gốc, đọc JSON và chuyển lỗi HTTP thành thông báo dễ hiển thị.
export async function api<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, options);
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(typeof body?.detail === "string" ? body.detail : `API trả lỗi ${response.status}`);
  }
  return response.json() as Promise<T>;
}

// Ghép địa chỉ API với đường dẫn file báo cáo do backend trả về.
export function artifactUrl(path: string): string {
  return `${API_BASE.replace(/\/api\/v1$/, "")}${path}`;
}

// Đổi tỷ lệ dạng 0–1 thành phần trăm theo định dạng Việt Nam.
export function percent(value: number | null | undefined): string {
  return value == null ? "—" : `${(value * 100).toLocaleString("vi-VN", { maximumFractionDigits: 2 })}%`;
}

// Định dạng số thập phân và hiện dấu gạch ngang nếu thiếu dữ liệu.
export function decimal(value: number | null | undefined, digits = 4): string {
  return value == null ? "—" : value.toLocaleString("vi-VN", { maximumFractionDigits: digits });
}
