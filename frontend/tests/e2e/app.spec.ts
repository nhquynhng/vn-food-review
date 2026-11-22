import { test, expect } from "@playwright/test";

test("discovery filters, reset, sorting, and correct restaurant detail", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Khám phá hương vị Việt Nam" })).toBeVisible();
  await expect(page.locator(".place-card")).toHaveCount(4);
  await page.getByLabel("Tìm kiếm", { exact: true }).fill("banh xeo");
  await expect(page.locator(".place-card")).toHaveCount(1);
  await page.locator(".place-card").getByRole("button", { name: "Xem chi tiết" }).click();
  await expect(page.getByRole("heading", { name: "Bánh Xèo Cô Út", exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Bánh Xèo Cô Út", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Trở về trang khám phá" }).click();
  await page.getByRole("button", { name: "Đặt lại", exact: true }).click();
  await page.getByLabel("Tỉnh / Thành phố").selectOption("Cần Thơ");
  await expect(page.locator(".place-card")).toHaveCount(2);
  await page.getByRole("button", { name: "Tiêu cực", exact: true }).click();
  await expect(page.locator(".place-card")).toHaveCount(0);
  await expect(page.getByRole("status")).toContainText("Chưa tìm thấy");
  await page.getByRole("button", { name: "Đặt lại", exact: true }).click();
  await page.getByLabel("Sắp xếp:").selectOption("Nhiều đánh giá nhất");
  await expect(page.locator(".place-card").first()).toContainText("Bún Bò Mệ Kéo");
});

test("reviews validate, submit, filter, and survive reload", async ({ page }) => {
  await page.goto("/#/place/1?review=1");
  await page.getByRole("button", { name: "Gửi đánh giá" }).click();
  await expect(page.getByRole("alert")).toContainText("tên");
  await page.getByLabel("Tên của bạn").fill("Khách kiểm thử");
  await page.getByLabel("Nội dung").fill("Món ăn ngon và phục vụ rất nhanh.");
  await page.getByRole("button", { name: "3 sao", exact: true }).click();
  await page.getByRole("button", { name: "Gửi đánh giá" }).click();
  await expect(page.getByRole("status")).toContainText("Đã gửi");
  await expect(page.locator(".review").first()).toContainText("Khách kiểm thử");
  await page.locator(".review-filters").getByRole("button", { name: "3" }).click();
  await expect(page.locator(".review").first()).toContainText("Khách kiểm thử");
  await page.reload();
  await expect(page.locator(".review").first()).toContainText("Khách kiểm thử");
});

test("all Figma pages render without horizontal overflow or runtime errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const [route, heading] of [
    ["/", "Khám phá hương vị Việt Nam"],
    ["/#/place/1", "Hủ Tiếu Bờ Kè"],
    ["/#/dashboard", "Ẩm thực Việt qua những con số"],
    ["/#/ml", "Đánh giá hiệu quả mô hình phân loại cảm xúc"],
  ]) {
    await page.goto(route);
    await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
  }
  await page.getByLabel("Chọn mô hình").selectOption("Naive Bayes");
  await expect(page.locator(".matrix i").first()).toHaveText("801");
  await expect(page.locator(".matrix i").nth(3)).toHaveText("84");
  expect(errors).toEqual([]);
});

test("navigation is available on mobile", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) await page.getByRole("button", { name: "Mở menu" }).click();
  await page.getByRole("button", { name: "Dashboard", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Ẩm thực Việt qua những con số" })).toBeVisible();
});

test("map selection, saved state, zoom, and detail menu work", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Bánh Xèo Cô Út, 4.7 sao" }).click();
  await expect(page.locator(".place-panel")).toContainText("Bánh Xèo Cô Út");
  await page.getByRole("button", { name: "Lưu địa điểm", exact: true }).click();
  await expect(page.getByRole("button", { name: "Bỏ lưu địa điểm" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByRole("button", { name: "Phóng to bản đồ" }).click();
  await expect(page.getByRole("button", { name: "Thu nhỏ bản đồ" })).toBeEnabled();
  await page.locator(".place-panel").getByRole("button", { name: "Xem chi tiết" }).click();
  await page.getByRole("button", { name: "Xem thêm thực đơn" }).click();
  await expect(page.locator(".menu-row").first()).toContainText("Bánh xèo tôm thịt");
  await page.getByRole("button", { name: "Mở bản đồ lớn" }).click();
  await expect(page.locator("#place-map")).toBeVisible();
  await page.getByRole("button", { name: "Đóng ×" }).click();
  await expect(page.locator("#place-map")).not.toBeVisible();
});

test("invalid detail URLs and corrupt stored reviews recover safely", async ({ page }) => {
  await page.goto("/#/place/9999");
  await expect(page.getByRole("heading", { name: "Khám phá hương vị Việt Nam" })).toBeVisible();
  await page.evaluate(() => localStorage.setItem("foodinsight-reviews-1", "{broken-json"));
  await page.goto("/#/place/1");
  await expect(page.getByRole("heading", { name: "Hủ Tiếu Bờ Kè", exact: true })).toBeVisible();
  await expect(page.locator(".review")).toHaveCount(5);
});
