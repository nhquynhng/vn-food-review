// Đổi mã nhóm quán, nhãn và tiện ích thành chữ tiếng Việt để hiển thị.
// Labels from data/FoodInsight_VN_Data_Dictionary.md.

const categoryLabels: Record<string, string> = {
  local_eatery: "Quán ăn bình dân",
  restaurant: "Nhà hàng",
  buffet: "Buffet",
  hotpot_grill: "Quán lẩu, nướng",
  seafood: "Quán hải sản",
  street_food: "Quán ăn đường phố",
  snack_shop: "Quán ăn vặt",
  fast_food: "Thức ăn nhanh",
  vegetarian: "Quán chay",
  cafe: "Quán cà phê",
  beverage_shop: "Quán đồ uống",
  bakery: "Tiệm bánh",
  dessert_shop: "Quán tráng miệng",
  pub_eatery: "Quán nhậu",
  food_court: "Khu ẩm thực",
  other: "Khác",
};

const tagLabels: Record<string, string> = {
  vietnamese: "Món Việt",
  northern_cuisine: "Ẩm thực miền Bắc",
  central_cuisine: "Ẩm thực miền Trung",
  southern_cuisine: "Ẩm thực miền Nam",
  mekong_cuisine: "Đặc sản miền Tây",
  regional_specialty: "Đặc sản địa phương",
  thai_cuisine: "Món Thái",
  korean_cuisine: "Món Hàn",
  japanese_cuisine: "Món Nhật",
  chinese_cuisine: "Món Hoa",
  western_cuisine: "Món Âu, Mỹ",
  rice_dishes: "Cơm, cơm phần",
  noodle_soup: "Bún, phở, hủ tiếu, mì nước",
  dry_noodles: "Mì, bún trộn, mì xào",
  porridge_soup: "Cháo, súp",
  bread_sandwich: "Bánh mì, sandwich",
  traditional_cakes: "Bánh dân gian, bánh xèo, bánh khọt",
  rolls: "Gỏi cuốn, bánh cuốn, món cuốn",
  seafood: "Hải sản",
  hotpot: "Lẩu",
  grilled_food: "Món nướng",
  fried_chicken: "Gà rán",
  burgers_pizza: "Burger, pizza",
  snacks: "Ăn vặt",
  salad: "Salad, rau trộn",
  vegetarian_food: "Món chay",
  desserts: "Món tráng miệng",
  sweet_soup: "Chè, tàu hũ",
  ice_cream: "Kem, sữa chua",
  pastry: "Bánh ngọt, bánh nướng",
  coffee: "Cà phê",
  milk_tea: "Trà sữa",
  fruit_tea: "Trà trái cây",
  juice_smoothie: "Nước ép, sinh tố",
  traditional_drinks: "Nước mía, nước sâm, đồ uống truyền thống",
  beer_food: "Món nhắm",
  solo_dining: "Ăn một mình",
  friends_gathering: "Tụ tập bạn bè",
  family_friendly: "Ăn cùng gia đình",
  child_friendly: "Phù hợp trẻ em",
  senior_friendly: "Phù hợp người lớn tuổi",
  date_night: "Hẹn hò",
  study_friendly: "Học bài",
  work_friendly: "Làm việc",
  relaxing: "Thư giãn",
  photo_spot: "Chụp ảnh, check-in",
  celebration: "Sinh nhật, liên hoan",
  business_meal: "Gặp gỡ, ăn uống công việc",
  quick_meal: "Ăn nhanh",
  leisure_meal: "Ăn uống thong thả",
  quiet: "Yên tĩnh",
  lively: "Sôi động",
  cozy: "Ấm cúng",
  spacious: "Rộng rãi",
  garden_style: "Phong cách sân vườn",
  riverside_view: "View sông",
  city_view: "View thành phố",
  traditional_style: "Phong cách truyền thống",
  modern_style: "Phong cách hiện đại",
  premium_experience: "Trải nghiệm cao cấp",
  breakfast: "Ăn sáng",
  lunch: "Ăn trưa",
  dinner: "Ăn tối",
  afternoon_snack: "Ăn xế",
  late_night_food: "Ăn khuya",
  light_meal: "Ăn nhẹ",
  group_set: "Combo, set nhóm",
  kids_menu: "Có thực đơn trẻ em",
};

const amenityLabels: Record<string, string> = {
  wifi: "Wi-Fi",
  power_outlets: "Ổ cắm điện",
  air_conditioning: "Máy lạnh",
  indoor_seating: "Chỗ ngồi trong nhà",
  outdoor_seating: "Chỗ ngồi ngoài trời",
  private_room: "Phòng riêng",
  group_seating: "Bàn cho nhóm đông",
  restroom: "Nhà vệ sinh",
  motorbike_parking: "Chỗ đậu xe máy",
  car_parking: "Chỗ đậu ô tô",
  wheelchair_access: "Lối vào phù hợp xe lăn",
  high_chairs: "Ghế ăn cho trẻ nhỏ",
  kids_play_area: "Khu vui chơi trẻ em",
  dine_in: "Phục vụ tại quán",
  takeaway: "Mua mang đi",
  delivery: "Giao hàng",
  reservations: "Nhận đặt bàn",
  pet_friendly: "Cho phép mang thú cưng",
  self_service: "Tự phục vụ",
  cash_payment: "Thanh toán tiền mặt",
  qr_payment: "Thanh toán QR/chuyển khoản",
  card_payment: "Thanh toán bằng thẻ",
  live_music: "Nhạc sống",
  tv_screen: "Màn hình TV",
};

// Tra tên tiếng Việt và ẩn mã dạng gạch dưới chưa có bản dịch.
function displayLabel(value: string, labels: Record<string, string>): string {
  const text = value.trim();
  if (Object.prototype.hasOwnProperty.call(labels, text)) return labels[text];
  return /^[a-z0-9]+(?:_[a-z0-9]+)+$/i.test(text) ? "" : text;
}

// Đọc mảng hoặc chuỗi danh sách, dịch từng mục và bỏ mục lặp.
function displayList(
  value: string | readonly string[] | null | undefined,
  labels: Record<string, string>,
): string[] {
  let items: unknown = value;
  if (typeof items === "string") {
    const text = items.trim();
    if (text.startsWith("[")) {
      try {
        items = JSON.parse(text);
      } catch {
        return [];
      }
    } else {
      items = text.split(";");
    }
  }
  if (!Array.isArray(items)) return [];
  const translated = items.flatMap((item) =>
    typeof item === "string" ? [displayLabel(item, labels)] : [],
  );
  return [...new Set(translated.filter(Boolean))];
}

// Gom tên loại quán, thẻ và tiện ích để component PlaceInfo dùng.
export function placeInfoLabels({
  category,
  tags,
  amenities,
}: {
  category?: string | null;
  tags?: string | readonly string[] | null;
  amenities?: string | readonly string[] | null;
}) {
  return {
    category: displayLabel(category ?? "", categoryLabels),
    tags: displayList(tags, tagLabels),
    amenities: displayList(amenities, amenityLabels).join(" · "),
  };
}
