// Chứa mô tả, địa chỉ và thực đơn mẫu, tra theo ID quán.
type PlaceDetails = { description: string; address: string; menu: string[][] };

export const placeDetails: Record<number, PlaceDetails> = {
  1: {
    description:
      "Quán hủ tiếu ven sông với không gian thoáng đãng, phục vụ các món nước đặc trưng miền Tây. Nước dùng ninh trong ngày, ăn kèm rau sống và các loại topping quen thuộc.",
    address:
      "Số 128, đường Trần Văn Hoài, khu vực 4, phường Xuân Khánh, quận Ninh Kiều, thành phố Cần Thơ",
    menu: [
      ["Hủ tiếu đặc biệt", "Tôm, thịt, trứng cút, xương ống", "65.000đ"],
      ["Hủ tiếu sườn non", "Sườn non, thịt bằm, hành phi", "55.000đ"],
      ["Hủ tiếu khô", "Sốt trộn đặc trưng, nước súp riêng", "50.000đ"],
      ["Nước sâm nhà nấu", "La hán quả và mía lau", "20.000đ"],
      ["Bánh quẩy", "Giòn nóng, dùng kèm món nước", "12.000đ"],
      ["Topping xương ống", "Phần thêm cho món hủ tiếu", "25.000đ"],
      ["Trà tắc mật ong", "Pha mới theo ly", "25.000đ"],
    ],
  },
  2: {
    description:
      "Bánh xèo miền Tây với vỏ bánh giòn, nhân tôm thịt và rau vườn. Không gian gần gũi, phù hợp những bữa ăn cùng gia đình và bạn bè.",
    address: "Cái Răng, Cần Thơ · Địa điểm mô phỏng",
    menu: [
      ["Bánh xèo tôm thịt", "Vỏ bánh giòn, tôm, thịt và giá", "45.000đ"],
      ["Bánh xèo đặc biệt", "Tôm, thịt, nấm và rau vườn", "65.000đ"],
      ["Rau thêm", "Rau sống theo mùa", "10.000đ"],
    ],
  },
  3: {
    description:
      "Bún bò mang hương vị Huế với nước dùng thơm sả, sợi bún mềm và phần thịt đầy đặn. Có thể điều chỉnh độ cay theo khẩu vị.",
    address: "Phú Hội, Huế · Địa điểm mô phỏng",
    menu: [
      ["Bún bò Huế", "Bò, chả và nước dùng thơm sả", "45.000đ"],
      ["Bún bò đặc biệt", "Bò, giò heo, chả cua", "60.000đ"],
      ["Trà đá", "Dùng kèm món ăn", "5.000đ"],
    ],
  },
  4: {
    description:
      "Cơm tấm với sườn nướng, bì, chả và nước mắm pha theo vị Sài Gòn. Phục vụ bữa sáng, bữa trưa và bữa tối trong không gian thân thiện.",
    address: "Quận 3, TP.HCM · Địa điểm mô phỏng",
    menu: [
      ["Cơm sườn nướng", "Sườn nướng và đồ chua", "50.000đ"],
      ["Cơm sườn bì chả", "Sườn, bì, chả trứng", "70.000đ"],
      ["Canh rong biển", "Canh nóng dùng kèm cơm", "15.000đ"],
    ],
  },
  5: {
    description:
      "Phở với nước dùng ninh xương, bánh phở mềm và thịt bò thái mỏng. Hương vị quen thuộc của một bữa sáng giữa lòng phố cổ Hà Nội.",
    address: "Hoàn Kiếm, Hà Nội · Địa điểm mô phỏng",
    menu: [
      ["Phở bò tái", "Thịt bò tái, bánh phở và hành", "55.000đ"],
      ["Phở bò đặc biệt", "Tái, chín, gầu và nạm", "80.000đ"],
      ["Quẩy nóng", "Dùng kèm phở", "10.000đ"],
    ],
  },
  6: {
    description:
      "Mì Quảng với tôm thịt, nước dùng đậm đà và đậu phộng rang. Mỗi phần được dùng cùng bánh tráng và rau sống.",
    address: "Hải Châu, Đà Nẵng · Địa điểm mô phỏng",
    menu: [
      ["Mì Quảng tôm thịt", "Tôm, thịt, trứng và đậu phộng", "40.000đ"],
      ["Mì Quảng gà", "Gà, nghệ và rau sống", "45.000đ"],
      ["Mì Quảng đặc biệt", "Phần đầy đặn với bánh tráng", "65.000đ"],
    ],
  },
};
