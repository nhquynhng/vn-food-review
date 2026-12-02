# FoodInsight VN — Miền giá trị thông tin quán ăn

## 1. Phạm vi và quy ước

Tài liệu quy định miền giá trị đề xuất (controlled vocabulary) cho ba cột bổ sung trong bảng `places` và file `places.csv`. Mục tiêu là chuẩn hóa dữ liệu để tìm kiếm, lọc và gợi ý thông minh; không thay đổi mô hình phân loại cảm xúc hiện có.

| Cột | Kiểu SQLite | Số giá trị | Ý nghĩa |
|---|---|---|---|
| `category` | `TEXT` | 1 | Loại hình kinh doanh chính của quán |
| `tags` | `TEXT` chứa JSON array | 0–n | Món/nhóm ẩm thực, nhu cầu, phong cách và đặc điểm trải nghiệm |
| `amenities` | `TEXT` chứa JSON array | 0–n | Tiện ích, cơ sở vật chất và dịch vụ thực tế |

**Quy ước lưu trữ:** lưu mã tiếng Anh dạng `snake_case` trong database/CSV; giao diện hiển thị nhãn tiếng Việt tương ứng. Mã ổn định để tránh trùng lặp do viết hoa, dấu tiếng Việt hoặc cách diễn đạt khác nhau. `category` có đúng một mã; `tags` và `amenities` là mảng mã không trùng nhau. Mảng `[]` nghĩa là chưa có thông tin được ghi nhận, không có nghĩa là quán chắc chắn không có đặc điểm/tiện ích nào. `other` dùng cho loại hình chưa thuộc danh mục; không tự tạo mã mới ngoài danh sách.

Tỉnh/thành, địa chỉ, tọa độ, giờ mở cửa, giá, số sao, điểm cảm xúc vẫn dùng các trường nghiệp vụ riêng. Không lặp các giá trị này vào ba cột. Tag vùng miền mô tả **phong cách món ăn**, không phải vị trí địa lý của quán.

## 2. Miền giá trị `category` — Loại hình quán

Chọn một loại chính theo hình thức phục vụ hoặc mô hình kinh doanh nổi bật nhất. Các nhóm món và nhu cầu phụ được lưu trong `tags`.

| Mã | Nhãn hiển thị | Phạm vi |
|---|---|---|
| `local_eatery` | Quán ăn bình dân | Quán cơm, bún, phở, hủ tiếu, bánh xèo, quán chuyên món phục vụ tại chỗ |
| `restaurant` | Nhà hàng | Nhà hàng gọi món, nhà hàng gia đình, nhà hàng cao cấp |
| `buffet` | Buffet | Buffet lẩu, nướng, hải sản, buffet tổng hợp |
| `hotpot_grill` | Quán lẩu, nướng | Lẩu/nướng gọi món hoặc theo set, không phải buffet |
| `seafood` | Quán hải sản | Hải sản là loại hình chuyên biệt chính, không phải buffet |
| `street_food` | Quán ăn đường phố | Xe đẩy, hàng rong, quầy thức ăn đường phố |
| `snack_shop` | Quán ăn vặt | Bánh tráng, xiên que, cá viên, đồ ăn vặt |
| `fast_food` | Thức ăn nhanh | Gà rán, burger, pizza, khoai tây chiên |
| `vegetarian` | Quán chay | Quán chuyên món chay, nhà hàng chay |
| `cafe` | Quán cà phê | Cà phê, cà phê sân vườn, cà phê học tập |
| `beverage_shop` | Quán đồ uống | Trà sữa, trà trái cây, nước ép, sinh tố |
| `bakery` | Tiệm bánh | Bánh mì, bánh ngọt, bánh nướng; tiệm bánh là mô hình chính |
| `dessert_shop` | Quán tráng miệng | Chè, kem, sữa chua, tàu hũ |
| `pub_eatery` | Quán nhậu | Món nhắm, quán bia, quán tụ tập ăn uống |
| `food_court` | Khu ẩm thực | Khu ăn uống có nhiều quầy, chợ ẩm thực |
| `other` | Khác | Loại hình chưa phân loại được |

**Quy tắc chống chồng chéo:** buffet hải sản → `buffet` + tag `seafood`; quán lẩu nướng gọi món → `hotpot_grill`; nhà hàng gia đình → `restaurant` + `family_friendly` nếu phù hợp; quán cà phê bán bánh → `cafe` + `pastry`; quán chay chuyên lẩu → `vegetarian` + `hotpot`. Dùng loại hình chính có bằng chứng, không suy ra chỉ từ một món trong menu.

## 3. Miền giá trị `tags` — Đặc điểm và nhu cầu

Một quán có thể có nhiều tag thuộc nhiều nhóm. Khuyến nghị khoảng 3–8 tag phù hợp/quán (không phải giới hạn cứng). Giao diện có thể nhóm tag theo các nhóm sau.

### 3.1. Phong cách ẩm thực và vùng miền (11)

| Mã | Nhãn hiển thị |
|---|---|
| `vietnamese` | Món Việt |
| `northern_cuisine` | Ẩm thực miền Bắc |
| `central_cuisine` | Ẩm thực miền Trung |
| `southern_cuisine` | Ẩm thực miền Nam |
| `mekong_cuisine` | Đặc sản miền Tây |
| `regional_specialty` | Đặc sản địa phương |
| `thai_cuisine` | Món Thái |
| `korean_cuisine` | Món Hàn |
| `japanese_cuisine` | Món Nhật |
| `chinese_cuisine` | Món Hoa |
| `western_cuisine` | Món Âu, Mỹ |

Tag miền Tây có thể đi cùng `southern_cuisine` và `vietnamese`. Tag vùng miền căn cứ vào món ăn, không căn cứ vào tỉnh/thành nơi quán đặt trụ sở.

### 3.2. Nhóm món ăn và đồ uống (25)

| Mã | Nhãn hiển thị |
|---|---|
| `rice_dishes` | Cơm, cơm phần |
| `noodle_soup` | Bún, phở, hủ tiếu, mì nước |
| `dry_noodles` | Mì, bún trộn, mì xào |
| `porridge_soup` | Cháo, súp |
| `bread_sandwich` | Bánh mì, sandwich |
| `traditional_cakes` | Bánh dân gian, bánh xèo, bánh khọt |
| `rolls` | Gỏi cuốn, bánh cuốn, món cuốn |
| `seafood` | Hải sản |
| `hotpot` | Lẩu |
| `grilled_food` | Món nướng |
| `fried_chicken` | Gà rán |
| `burgers_pizza` | Burger, pizza |
| `snacks` | Ăn vặt |
| `salad` | Salad, rau trộn |
| `vegetarian_food` | Món chay |
| `desserts` | Món tráng miệng |
| `sweet_soup` | Chè, tàu hũ |
| `ice_cream` | Kem, sữa chua |
| `pastry` | Bánh ngọt, bánh nướng |
| `coffee` | Cà phê |
| `milk_tea` | Trà sữa |
| `fruit_tea` | Trà trái cây |
| `juice_smoothie` | Nước ép, sinh tố |
| `traditional_drinks` | Nước mía, nước sâm, đồ uống truyền thống |
| `beer_food` | Món nhắm |

Tên món cụ thể như phở bò, bánh xèo tôm, cơm tấm sườn vẫn lấy từ bảng `menu_items`; tag chỉ biểu thị nhóm món để lọc nhanh. Một mã cùng tên ở `category` và `tags` (ví dụ `seafood`) có ý nghĩa khác nhau theo từng cột.

### 3.3. Nhu cầu, đối tượng và dịp ăn uống (14)

| Mã | Nhãn hiển thị |
|---|---|
| `solo_dining` | Ăn một mình |
| `friends_gathering` | Tụ tập bạn bè |
| `family_friendly` | Ăn cùng gia đình |
| `child_friendly` | Phù hợp trẻ em |
| `senior_friendly` | Phù hợp người lớn tuổi |
| `date_night` | Hẹn hò |
| `study_friendly` | Học bài |
| `work_friendly` | Làm việc |
| `relaxing` | Thư giãn |
| `photo_spot` | Chụp ảnh, check-in |
| `celebration` | Sinh nhật, liên hoan |
| `business_meal` | Gặp gỡ, ăn uống công việc |
| `quick_meal` | Ăn nhanh |
| `leisure_meal` | Ăn uống thong thả |

Không suy diễn độ phù hợp theo độ tuổi từ tên quán. `child_friendly` và `senior_friendly` cần thông tin phù hợp về món ăn, không gian hoặc cách phục vụ. Không đồng nghĩa với an toàn y tế hay dinh dưỡng.

### 3.4. Không gian và phong cách trải nghiệm (10)

| Mã | Nhãn hiển thị |
|---|---|
| `quiet` | Yên tĩnh |
| `lively` | Sôi động |
| `cozy` | Ấm cúng |
| `spacious` | Rộng rãi |
| `garden_style` | Phong cách sân vườn |
| `riverside_view` | View sông |
| `city_view` | View thành phố |
| `traditional_style` | Phong cách truyền thống |
| `modern_style` | Phong cách hiện đại |
| `premium_experience` | Trải nghiệm cao cấp |

Không gán `quiet` và `lively` cùng lúc nếu không có căn cứ rõ ràng về các khu vực/khung giờ khác nhau.

### 3.5. Bữa ăn và lựa chọn thực đơn (8)

| Mã | Nhãn hiển thị |
|---|---|
| `breakfast` | Ăn sáng |
| `lunch` | Ăn trưa |
| `dinner` | Ăn tối |
| `afternoon_snack` | Ăn xế |
| `late_night_food` | Ăn khuya |
| `light_meal` | Ăn nhẹ |
| `group_set` | Combo, set nhóm |
| `kids_menu` | Có thực đơn trẻ em |

Các tag bữa ăn phải phù hợp với giờ phục vụ và thực đơn. `kids_menu` chỉ dùng nếu thực đơn thực sự có nhóm món trẻ em. Mức giá dùng trường giá hiện có, không tạo tag giá rẻ/đắt cố định khi có thể tính từ giá.

## 4. Miền giá trị `amenities` — Tiện ích và dịch vụ (24)

Chỉ gán khi có thông tin xác nhận hoặc đã được quy định rõ trong dữ liệu giả lập. Không suy ra mọi quán cà phê đều có Wi-Fi hoặc mọi nhà hàng đều có bãi đậu ô tô.

| Nhóm | Mã | Nhãn hiển thị |
|---|---|---|
| Kết nối | `wifi` | Wi-Fi |
| Kết nối | `power_outlets` | Ổ cắm điện |
| Không gian | `air_conditioning` | Máy lạnh |
| Không gian | `indoor_seating` | Chỗ ngồi trong nhà |
| Không gian | `outdoor_seating` | Chỗ ngồi ngoài trời |
| Không gian | `private_room` | Phòng riêng |
| Không gian | `group_seating` | Bàn cho nhóm đông |
| Không gian | `restroom` | Nhà vệ sinh |
| Di chuyển | `motorbike_parking` | Chỗ đậu xe máy |
| Di chuyển | `car_parking` | Chỗ đậu ô tô |
| Di chuyển | `wheelchair_access` | Lối vào phù hợp xe lăn |
| Gia đình | `high_chairs` | Ghế ăn cho trẻ nhỏ |
| Gia đình | `kids_play_area` | Khu vui chơi trẻ em |
| Dịch vụ | `dine_in` | Phục vụ tại quán |
| Dịch vụ | `takeaway` | Mua mang đi |
| Dịch vụ | `delivery` | Giao hàng |
| Dịch vụ | `reservations` | Nhận đặt bàn |
| Dịch vụ | `pet_friendly` | Cho phép mang thú cưng |
| Dịch vụ | `self_service` | Tự phục vụ |
| Thanh toán | `cash_payment` | Thanh toán tiền mặt |
| Thanh toán | `qr_payment` | Thanh toán QR/chuyển khoản |
| Thanh toán | `card_payment` | Thanh toán bằng thẻ |
| Giải trí | `live_music` | Nhạc sống |
| Giải trí | `tv_screen` | Màn hình TV |

`delivery`, `reservations` và các hình thức thanh toán chỉ mô tả dịch vụ của quán. FoodInsight VN không cần triển khai chức năng đặt bàn, đặt món hoặc thanh toán.

## 5. Quy tắc dữ liệu và áp dụng bộ lọc

- `category`: lọc một hoặc nhiều loại hình theo phép OR.
- `tags`: các nhóm món có thể lọc OR; các nhóm nhu cầu bắt buộc có thể kết hợp AND. Nếu người dùng không chọn thì bỏ qua nhóm tương ứng.
- `amenities`: khi người dùng yêu cầu nhiều tiện ích, mặc định quán phải có đủ các tiện ích đó (AND).
- Giá, khu vực và giờ mở cửa: lọc từ trường nghiệp vụ gốc, không dựa vào tag suy đoán.
- Gợi ý thông minh: lọc theo các điều kiện trên trước, sau đó xếp hạng bằng điểm yêu thích tổng hợp từ cảm xúc hoặc số sao theo lựa chọn của người dùng. Không coi các tag là nhãn dự đoán của mô hình ML.
- Nếu không có kết quả, đề nghị nới bộ lọc; không tự bỏ tiêu chí bắt buộc.
- Với dữ liệu thiếu, không tự gán tag/tiện ích từ đánh giá cảm xúc tổng thể. Không coi `[]` là xác nhận quán không có tiện ích.
- Mở rộng danh mục phải cập nhật chung tài liệu, danh mục backend và nhãn frontend; không cho phép mỗi quán tự phát sinh một cách viết khác nhau.

## 6. Ví dụ dữ liệu chuẩn hóa (giả lập)

| Loại quán | `category` | `tags` | `amenities` |
|---|---|---|---|
| Cà phê học bài | `cafe` | `["coffee","study_friendly","quiet","work_friendly"]` | `["wifi","power_outlets","air_conditioning","indoor_seating"]` |
| Bánh xèo miền Tây | `local_eatery` | `["vietnamese","mekong_cuisine","traditional_cakes","family_friendly"]` | `["dine_in","takeaway","motorbike_parking"]` |
| Buffet lẩu nướng | `buffet` | `["hotpot","grilled_food","friends_gathering","group_set"]` | `["air_conditioning","group_seating","qr_payment"]` |
| Quán chè | `dessert_shop` | `["sweet_soup","desserts","afternoon_snack"]` | `["dine_in","takeaway"]` |
| Quán cơm gia đình | `local_eatery` | `["rice_dishes","vietnamese","family_friendly","lunch","dinner"]` | `["group_seating","high_chairs","car_parking"]` |
| Quán ăn vặt | `snack_shop` | `["snacks","friends_gathering","afternoon_snack"]` | `["takeaway","qr_payment"]` |
| Quán chay | `vegetarian` | `["vegetarian_food","rice_dishes","vietnamese","lunch"]` | `["dine_in","takeaway"]` |
| Nhà hàng hẹn hò | `restaurant` | `["western_cuisine","date_night","cozy","premium_experience"]` | `["indoor_seating","air_conditioning","reservations","card_payment"]` |

### Ví dụ JSON API

```json
{
  "id": 1,
  "category": "cafe",
  "tags": ["coffee", "study_friendly", "quiet"],
  "amenities": ["wifi", "power_outlets", "air_conditioning"]
}
```

### Ví dụ CSV UTF-8

```csv
id,category,tags,amenities
1,cafe,"[""coffee"",""study_friendly"",""quiet""]","[""wifi"",""power_outlets"",""air_conditioning""]"
2,local_eatery,"[""vietnamese"",""rice_dishes"",""family_friendly""]","[""dine_in"",""takeaway""]"
3,other,[],[]
```

Đây chỉ là mẫu các cột bổ sung, không phải cấu trúc đầy đủ của `places.csv`. Khi cập nhật dữ liệu hiện có phải giữ nguyên `id`, các cột cũ và liên kết với thực đơn/bình luận. Dùng thư viện CSV để ghi/đọc đúng dấu ngoặc kép, không tự tách chuỗi theo dấu phẩy.

## 7. Chốt phạm vi triển khai

| Cột | Số giá trị cho phép |
|---|---:|
| `category` | 16 |
| `tags` | 68 |
| `amenities` | 24 |

Tổng 108 mục trong ba miền giá trị; các mã trùng giữa hai cột được kiểm tra theo danh mục riêng của từng cột. Không cần sử dụng toàn bộ giá trị ngay khi bổ sung dữ liệu.

Đây là danh mục đề xuất cho FoodInsight VN, không phải kết quả kiểm kê các quán hiện có. Các giá trị cụ thể của từng quán cần được đối chiếu với mô tả/thực đơn hoặc quy định trong bộ dữ liệu giả lập trước khi nhập database. Không yêu cầu tạo thêm model ML, bảng Admin hay nghiệp vụ giao dịch.
