// Đọc danh mục tỉnh và xã/phường từ thư viện địa chỉ Việt Nam.
import addressData, { type Province, type Ward } from "vietnam-address-database";

export const provinces: Province[] =
  (addressData.find((item) => item.type === "table" && item.name === "provinces")?.data as Province[]) ?? [];

export const wards: Ward[] =
  (addressData.find((item) => item.type === "table" && item.name === "wards")?.data as Ward[]) ?? [];

// Bỏ dấu, tiền tố và thống nhất tên TP.HCM để đối chiếu dữ liệu.
export function normalizeCityName(name: string): string {
  const n = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/^(thanh pho|tinh|tp\.?)\s*/i, "")
    .trim();
  if (n === "hcm" || n === "tp hcm") return "ho chi minh";
  return n;
}

// Tìm mã tỉnh theo tên rồi lấy các xã/phường thuộc mã đó.
export function getWardsByProvinceName(provinceName: string): Ward[] {
  const norm = normalizeCityName(provinceName);
  const prov = provinces.find((p) => normalizeCityName(p.name) === norm);
  if (!prov) return [];
  return wards.filter((w) => w.province_code === prov.province_code);
}
