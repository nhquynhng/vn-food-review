// Khai báo các lựa chọn và thuật toán lọc, xếp hạng gợi ý quán.
import type { PlaceItem } from "../../lib/models";

export const budgets = [
  { label: "Dưới 50.000đ", min: 0, max: 49_999 },
  { label: "50.000đ – 150.000đ", min: 50_000, max: 150_000 },
  { label: "150.000đ – 300.000đ", min: 150_000, max: 300_000 },
  { label: "Trên 300.000đ", min: 300_001, max: Infinity },
  { label: "Không giới hạn", min: 0, max: Infinity },
];

export const foods = [
  {
    label: "Món Việt",
    image: "food-covers/pho_03",
    pattern: /vietnamese|món việt|phở|bún|hủ tiếu|cơm|bánh xèo|mì quảng|xôi|bánh mì|bánh cuốn/u,
  },
  {
    label: "Đặc sản vùng miền",
    image: "food-covers/mi_quang_01",
    pattern: /regional_specialty|đặc sản|vùng miền|mì quảng|bún bò|bún mắm|bánh huế/u,
  },
  { label: "Hải sản", image: "food/hai_san/commons_01", pattern: /seafood|hải sản|quán ốc/u },
  { label: "Lẩu", image: "food/lau/commons_01", pattern: /hotpot|lẩu/u },
  {
    label: "Buffet nướng",
    image: "food-covers/com_tam_05",
    pattern: /buffet.*(?:nướng|grilled_food)|(?:nướng|grilled_food).*buffet/u,
  },
  {
    label: "Đồ ăn vặt",
    image: "food-covers/banh_trang_02",
    pattern: /snack_shop|snacks|dessert_shop|ăn vặt|bánh tráng|quán chè/u,
  },
  {
    label: "Fast food",
    image: "food/ga_ran/commons_01",
    pattern: /fast_food|fast food|đồ ăn nhanh|gà rán|burger|pizza/u,
  },
  {
    label: "Món Thái",
    image: "food/mon_thai/commons_01",
    pattern: /thai_cuisine|món thái|ẩm thực thái|kiểu thái|pad thai|tom yum/u,
  },
  {
    label: "Cà phê và đồ uống",
    image: "food-covers/ca_phe_01",
    pattern: /coffee|beverage_shop|cà phê|cafe|đồ uống|trà sữa|sinh tố|nước ép/u,
  },
];

export const purposes = [
  { label: "Ăn một mình", icon: "user", terms: "solo_dining|một mình|bàn riêng|suất nhỏ|phần nhỏ" },
  {
    label: "Tụ tập bạn bè",
    icon: "users",
    terms: "friends_gathering|bạn bè|nhóm bạn|nhóm đông|gọi chung",
  },
  { label: "Hẹn hò", icon: "heart", terms: "date_night|hẹn hò|cặp đôi|lãng mạn" },
  { label: "Ăn cùng gia đình", icon: "store", terms: "family_friendly|gia đình|trẻ em" },
  {
    label: "Học bài, làm việc",
    icon: "calendar",
    terms: "study_friendly|work_friendly|học bài|làm việc",
  },
  { label: "Cà phê thư giãn", icon: "coffee", terms: "leisure_coffee|cà phê|cafe" },
  {
    label: "Ăn uống tiết kiệm",
    icon: "wallet",
    terms: "budget_friendly|tiết kiệm|bình dân|giá rẻ",
  },
];

export const priorities = [
  {
    id: "popularity",
    label: "Được thực khách yêu thích",
    description: "Ưu tiên điểm yêu thích từ đánh giá.",
    icon: "heart",
  },
  {
    id: "rating",
    label: "Số sao cao nhất",
    description: "Ưu tiên điểm sao trung bình của quán.",
    icon: "star",
  },
  {
    id: "balanced",
    label: "Cân bằng số sao và cảm xúc",
    description: "Kết hợp điểm sao và điểm yêu thích.",
    icon: "activity",
  },
  {
    id: "random",
    label: "Lựa chọn bất ngờ",
    description: "Chọn ngẫu nhiên trong các quán phù hợp.",
    icon: "sparkles",
  },
];

// Tách mức giá thấp nhất và cao nhất từ chuỗi giá, hỗ trợ hậu tố k.
export function priceRange(price: string): [number, number] | null {
  const amounts = [...price.matchAll(/(\d+(?:[.,]\d{3})*)\s*(k|₫|đ|vnd)?/gi)].map(
    (match) => Number(match[1].replace(/[.,]/g, "")) * (match[2]?.toLowerCase() === "k" ? 1000 : 1),
  );
  return amounts.length ? [Math.min(...amounts), Math.max(...amounts)] : null;
}

// Tìm nhóm món đã chọn xuất hiện trong tên, mô tả, loại hoặc thẻ của quán.
export function matchingFoods(place: PlaceItem, selections: number[]) {
  const text = [place.category, place.name, place.description, place.tags].join(" ").toLowerCase();
  return selections.map((index) => foods[index]).filter((food) => food.pattern.test(text));
}

// Tách khu vực từ tên địa phương hoặc dò trong địa chỉ chi tiết.
export function placeArea(place: PlaceItem) {
  if (place.location.includes(",")) return place.location.split(",")[0].trim();
  const segment = place.address?.match(/(?:^|,\s*)(?:khu vực|phường|xã|quận|huyện)\s+([^,·]+)/iu);
  return segment?.[1].trim() ?? "";
}

// Lọc theo khoảng giá giao nhau, nhóm món và mục đích rồi xếp hạng hoặc trộn ngẫu nhiên.
export function rankRecommendations(
  places: PlaceItem[],
  criteria: { min: number; max: number; foods: number[]; purpose: string; priority: string },
) {
  const { min, max, purpose, priority } = criteria;
  const candidates = places.filter((place) => {
    const range = priceRange(place.price);
    const text = [place.name, place.description, place.tags, place.amenities, place.category]
      .join(" ")
      .toLowerCase();
    return (
      ((min === 0 && max === Infinity) || (range && range[0] <= max && range[1] >= min)) &&
      (!criteria.foods.length || matchingFoods(place, criteria.foods).length > 0) &&
      (!purpose || purpose.split("|").some((term) => text.includes(term)))
    );
  });
  if (priority === "random") {
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }
    return candidates;
  }
  // Chấm theo sao, điểm yêu thích hoặc trung bình hai điểm sau khi đưa về thang 100.
  const score = (place: PlaceItem) => {
    const popularity =
      place.popularity_level === "insufficient" ? 0 : (place.popularity_score ?? place.positive);
    if (priority === "rating") return place.rating;
    if (priority === "balanced") return (place.rating * 20 + popularity) / 2;
    return popularity;
  };
  return candidates.sort((a, b) => score(b) - score(a) || b.reviews - a.reviews || a.id - b.id);
}
