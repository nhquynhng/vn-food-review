// Cung cấp bộ lọc quán, sắp xếp và kiểm tra review dùng lại ở nhiều trang.
import { normalizeCityName } from "./vietnam-address";

export type PlaceSummary = {
  name: string;
  location: string;
  rating: number;
  reviews: number;
  positive: number;
  sentiment: string;
};

export type Filters = {
  query: string;
  city: string;
  area: string;
  rating: number;
  sentiment: string;
};

export const defaultFilters: Filters = {
  query: "",
  city: "Tất cả tỉnh thành",
  area: "Tất cả khu vực",
  rating: 0,
  sentiment: "Tất cả",
};

// Bỏ dấu và chuyển chữ thường để so khớp chuỗi.
function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .trim();
}

// Lọc theo tên quán, địa phương, số sao và cảm xúc. Từ khóa có dấu được so khớp theo dấu.
export function filterPlaces<T extends PlaceSummary>(places: T[], filters: Filters): T[] {
  const query = filters.query.normalize("NFC").toLowerCase().trim();
  const queryWithoutDiacritics = normalize(query);
  const matchDiacritics = query !== queryWithoutDiacritics;
  const targetCity = normalizeCityName(filters.city);
  const targetArea = normalize(filters.area).replace(/^(phuong|xa|thi tran)\s+/i, "");
  return places.filter((place) => {
    const cityPart = place.location.split(",").pop() || "";
    const areaPart = place.location.split(",")[0] || "";
    const cityMatch =
      filters.city === defaultFilters.city || normalizeCityName(cityPart) === targetCity;
    const areaMatch =
      filters.area === defaultFilters.area || normalize(areaPart).includes(targetArea);
    const searchableName = matchDiacritics
      ? place.name.normalize("NFC").toLowerCase()
      : normalize(place.name);
    return (
      searchableName.includes(query) &&
      cityMatch &&
      areaMatch &&
      place.rating >= filters.rating &&
      (filters.sentiment === defaultFilters.sentiment || place.sentiment === filters.sentiment)
    );
  });
}

// Sắp quán giảm dần theo tiêu chí đang chọn trên một bản sao của danh sách.
export function sortPlaces<T extends PlaceSummary>(places: T[], sort: string): T[] {
  const metric =
    sort === "Nhiều đánh giá nhất" ? "reviews" : sort === "Tỷ lệ tích cực" ? "positive" : "rating";
  return [...places].sort((a, b) => b[metric] - a[metric]);
}

// Kiểm tra tên, nội dung và sao, trả thông báo nếu có trường không hợp lệ.
export function validateReview(name: string, content: string, stars: number): string {
  if (!name.trim()) return "Bạn hãy nhập tên hiển thị.";
  if (name.trim().length > 80) return "Tên hiển thị tối đa 80 ký tự.";
  if (content.trim().length < 10) return "Đánh giá cần ít nhất 10 ký tự.";
  if (content.trim().length > 2000) return "Đánh giá tối đa 2.000 ký tự.";
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) return "Bạn hãy chọn từ 1 đến 5 sao.";
  return "";
}
