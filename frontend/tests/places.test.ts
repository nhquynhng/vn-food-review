import assert from "node:assert/strict";
import test from "node:test";
import { filterPlaces, sortPlaces, validateReview } from "../src/lib/places.ts";

const places = [
  {
    id: 1,
    name: "Hủ Tiếu Bờ Kè",
    location: "Ninh Kiều, Cần Thơ",
    rating: 4.8,
    reviews: 1248,
    positive: 92,
    sentiment: "Tích cực",
  },
  {
    id: 2,
    name: "Bánh Xèo Cô Út",
    location: "Cái Răng, Cần Thơ",
    rating: 4.7,
    reviews: 876,
    positive: 89,
    sentiment: "Tích cực",
  },
  {
    id: 3,
    name: "Bún Bò Mệ Kéo",
    location: "Phú Hội, Huế",
    rating: 4.6,
    reviews: 2031,
    positive: 87,
    sentiment: "Tích cực",
  },
  {
    id: 4,
    name: "Mì Quảng Ven Sông",
    location: "Hải Châu, Đà Nẵng",
    rating: 3.8,
    reviews: 624,
    positive: 55,
    sentiment: "Tiêu cực",
  },
];
const defaults = {
  query: "",
  city: "Tất cả tỉnh thành",
  area: "Tất cả khu vực",
  rating: 0,
  sentiment: "Tất cả",
};

test("search matches Vietnamese names with or without accents", () => {
  assert.deepEqual(
    filterPlaces(places, { ...defaults, query: "  hu tieu  " }).map((p) => p.id),
    [1],
  );
  assert.deepEqual(
    filterPlaces(places, { ...defaults, query: "ĐÀ NẴNG" }).map((p) => p.id),
    [4],
  );
});

test("city, area, rating, and sentiment filters combine", () => {
  assert.deepEqual(
    filterPlaces(places, {
      ...defaults,
      city: "Cần Thơ",
      area: "Cái Răng",
      rating: 4,
      sentiment: "Tích cực",
    }).map((p) => p.id),
    [2],
  );
  assert.deepEqual(filterPlaces(places, { ...defaults, city: "Huế", sentiment: "Tiêu cực" }), []);
  assert.equal(filterPlaces(places, defaults).length, 4);
});

test("sorting uses the selected metric without mutating the source", () => {
  assert.deepEqual(
    sortPlaces(places, "Nhiều đánh giá nhất").map((p) => p.id),
    [3, 1, 2, 4],
  );
  assert.deepEqual(
    sortPlaces(places, "Tỷ lệ tích cực").map((p) => p.id),
    [1, 2, 3, 4],
  );
  assert.deepEqual(
    sortPlaces([...places].reverse(), "Điểm cao nhất").map((p) => p.id),
    [1, 2, 3, 4],
  );
  assert.equal(places[0].id, 1);
});

test("reviews require a name, meaningful content, and a valid star count", () => {
  assert.ok(validateReview(" ", "Món ăn ngon", 5));
  assert.ok(validateReview("An", "   ", 5));
  assert.ok(validateReview("An", "Món ăn ngon", 0));
  assert.ok(validateReview("An", "Món ăn ngon", 6));
  assert.equal(validateReview("An", "Nước dùng ngon, phục vụ nhanh.", 5), "");
});
