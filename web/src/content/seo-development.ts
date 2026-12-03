// Content for /seo-development — a sandbox that shows the expected SEO and
// listing UI output (title, description, robots, canonical, H1, breadcrumb)
// for an Astra Otopart /products URL, given a mocked listing response. Kept
// as data so slugs, sort options and wording can change without touching
// the rules in lib/seo-development.ts.
//
// Source of truth: "PLP 5 Level — Acuan Teknis Path, Data, dan SEO" v1.0
// (2 Desember 2026, branch feature/aosb2c-plp).
//
// Indonesian only, like /astra-otoshop: the audience is the Astra team.

// Title suffix when the listing has no scored brand at all.
export const FALLBACK_SUFFIX_BRAND = "Astra Otoparts";

// Most segments a /products path may have (PRODUCT_MAX_SEGMENTS).
export const MAX_SEGMENTS = 5;

// Level 1 (K): segment one must be one of these.
export const categories: Record<string, string> = {
  aki: "Aki",
  oli: "Oli",
  ban: "Ban",
  "kampas-rem": "Kampas Rem",
  busi: "Busi",
};

// Levels 2–4 (T → B → M). A vehicle brand only exists under its type and a
// model only under its brand, so "honda" under mobil and under motor are
// two different brands with their own models.
export type VehicleBrand = { name: string; models: Record<string, string> };
export type VehicleType = { name: string; brands: Record<string, VehicleBrand> };

export const vehicleTypes: Record<string, VehicleType> = {
  mobil: {
    name: "Mobil",
    brands: {
      toyota: { name: "Toyota", models: { avanza: "Avanza", innova: "Innova", rush: "Rush" } },
      honda: { name: "Honda", models: { brio: "Brio", jazz: "Jazz", "hr-v": "HR-V" } },
      daihatsu: { name: "Daihatsu", models: { xenia: "Xenia", terios: "Terios" } },
    },
  },
  motor: {
    name: "Motor",
    brands: {
      honda: { name: "Honda", models: { beat: "Beat", vario: "Vario" } },
      yamaha: { name: "Yamaha", models: { nmax: "NMAX", aerox: "Aerox" } },
    },
  },
};

// Level 5 (P): product brands. Always the last segment.
export const brands: Record<string, string> = {
  "gs-astra": "GS Astra",
  incoe: "Incoe",
  aspira: "Aspira",
  "federal-oil": "Federal Oil",
  "shell-helix": "Shell Helix",
};

// Same order and labels as the "Urutkan" dropdown on the site.
export const sortOptions = [
  { value: "terlaris", label: "Terlaris" },
  { value: "terpopuler", label: "Terpopuler" },
  { value: "harga-terendah", label: "Harga Terendah" },
  { value: "harga-tertinggi", label: "Harga Tertinggi" },
  { value: "terbaru", label: "Terbaru" },
];

// Mocked listing response the page starts with; every field is editable.
// `products` are the listing's products with their ranking score: brands
// are ordered by their best-scoring product, so here Incoe leads.
export const initialResponse = {
  totalProducts: 48,
  outOfStock: 8,
  minPrice: 250000,
  internalLink: true,
  products: [
    { brand: "Incoe", score: 95 },
    { brand: "GS Astra", score: 90 },
    { brand: "Incoe", score: 82 },
    { brand: "Aspira", score: 70 },
    { brand: "GS Astra", score: 64 },
  ],
};

export const initialPath = "/products/aki";

// Paths from plp-5-level-examples.json, one click away.
export const examplePaths = [
  "/products",
  "/products?page=2",
  "/products/aki",
  "/products/aki/mobil",
  "/products/aki/gs-astra",
  "/products/aki/mobil/toyota",
  "/products/aki/mobil/gs-astra",
  "/products/aki/mobil/toyota/avanza",
  "/products/aki/mobil/toyota/gs-astra",
  "/products/aki/mobil/toyota/avanza/gs-astra",
  "/products/aki/mobil-1/toyota",
  "/products?brand=gs-astra",
  "/products?brand=gs-astra&category=aki",
  "/products?category=aki",
  "/products?category=oli&page=2",
  "/products?category=kampas-rem&brand=incoe",
  "/products/aki?category=oli",
  "/products?category=asdfgh",
  "/products/aki?brand=gs-astra",
  "/products/aki?brand=gs-astra,incoe",
  "/products/aki?priceMin=100000",
  "/products/aki/mobil?page=2&sort=terlaris",
  "/products?search=aki",
];

// Paths the resolver rejects (HTTP 404), from the same examples file.
export const notFoundPaths = [
  "/products/mobil",
  "/products/gs-astra",
  "/products/aki/toyota",
  "/products/aki/mobil/avanza",
  "/products/aki/gs-astra/mobil",
  "/products/aki/mobil/toyota/avanza/gs-astra/extra",
  "/products/aki/asdfgh",
];

// Human-readable shape of each template, shown on /doc. Indonesian in every
// locale: these are the site's own wording. Keep in sync with
// resolveExpected in lib/seo-development.ts.
const SUFFIX = "| {topBrands[0]}";

export const titlePatterns = {
  products: `Produk Otomotif Original ${SUFFIX}`,
  brand: `Jual Produk {Brand} Berkualitas Original ${SUFFIX}`,
  category: `Jual {Kategori} [{BrandProduk}] Berkualitas Original ${SUFFIX}`,
  vehicle: `Jual {Kategori} {vehicleName} [{BrandProduk}] Berkualitas Original ${SUFFIX}`,
  vehicleShort: `{Kategori} {vehicleName} [{BrandProduk}] ${SUFFIX}`,
  search: `Pencarian {query} ${SUFFIX}`,
};

export const descriptionPatterns = {
  products: "Temukan produk dan sparepart original pilihan terbaik dengan garansi resmi hanya di Astra Otopart.",
  category:
    "Belanja {kategori} original untuk mobil dan motor: {brand1}, {brand2}, dan lainnya. Bergaransi resmi, mulai Rp250.000.",
  categoryBrand:
    "Belanja {kategori} {BrandProduk} original untuk mobil dan motor. Bergaransi resmi, mulai Rp250.000.",
  vehicle:
    "Cari {kategori} untuk {vehicleName} [{BrandProduk}]? Pilih [N+] {kategori} original sesuai spesifikasi, bergaransi resmi, mulai Rp 250.000.",
  brand:
    "Belanja produk {Brand} original untuk mobil dan motor. [N+ pilihan bergaransi resmi | Bergaransi resmi], mulai Rp250.000.",
  search:
    "Hasil pencarian untuk {query}. Temukan produk dan sparepart original pilihan terbaik dengan garansi resmi hanya di Astra Otopart.",
};
