export interface ProductConfig {
  value: string;
  label: string;
  dpRequired: boolean;
  maxPlafon: number;
  maxTenor: number;
  note?: string;
}

export const PRODUCTS: ProductConfig[] = [
  { value: "UMROH", label: "Pembiayaan Umroh", dpRequired: true, maxPlafon: 40000000, maxTenor: 7 },
  { value: "HAJI_REGULER", label: "Haji Reguler", dpRequired: false, maxPlafon: 25000000, maxTenor: 7 },
  { value: "HAJI_KHUSUS", label: "Haji Khusus", dpRequired: false, maxPlafon: 70000000, maxTenor: 7, note: "Plafon $4000 / ± Rp 70 juta" },
  { value: "KEBERANGKATAN_HAJI", label: "Keberangkatan Haji", dpRequired: false, maxPlafon: 35000000, maxTenor: 7 },
];

export function getProduct(value: string): ProductConfig | undefined {
  return PRODUCTS.find((p) => p.value === value);
}

export function formatRupiah(n: number | null | undefined): string {
  return "Rp " + (n ?? 0).toLocaleString("id-ID");
}
