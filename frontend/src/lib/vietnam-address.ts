import addressData, { type Province, type Ward } from "vietnam-address-database";

export const provinces: Province[] =
  (addressData.find((item) => item.type === "table" && item.name === "provinces")?.data as Province[]) ?? [];

export const wards: Ward[] =
  (addressData.find((item) => item.type === "table" && item.name === "wards")?.data as Ward[]) ?? [];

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

export function getWardsByProvinceName(provinceName: string): Ward[] {
  const norm = normalizeCityName(provinceName);
  const prov = provinces.find((p) => normalizeCityName(p.name) === norm);
  if (!prov) return [];
  return wards.filter((w) => w.province_code === prov.province_code);
}
