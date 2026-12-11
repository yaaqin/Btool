// Golden tests for lib/seo-development.ts. Expected values are copied from
// plp-5-level-examples.json (PLP 5 Level v1.0, 2 Desember 2026), so a
// failure here means the sandbox no longer matches the site's spec.
//
// Run: npm test   (no npm install needed — Node strips the types itself)
import { test } from "node:test";
import assert from "node:assert/strict";

import {
  rankBrands,
  resolveExpected,
  type Expected,
  type Found,
  type ListingResponse,
  type Thresholds,
} from "@/lib/seo-development";

const THRESHOLDS: Thresholds = { titleMaxLength: 60, minProducts: 3, maxOutOfStockPercent: 50 };

// assumedSeoContext from the examples file: 48 products, 40 in stock,
// lowest price 250.000, GS Astra as top brand (Incoe second, which is what
// the K description lists).
const CONTEXT: ListingResponse = {
  totalProducts: 48,
  outOfStock: 8,
  minPrice: 250000,
  internalLink: true,
  products: [
    { brand: "GS Astra", score: 90 },
    { brand: "Incoe", score: 80 },
  ],
};

function ok(path: string, response: ListingResponse = CONTEXT): Found {
  const r = resolveExpected(path, response, THRESHOLDS);
  assert.equal(r.status, "ok", `${path} should resolve, got ${JSON.stringify(r)}`);
  return r as Found;
}

function notFound(path: string, response: ListingResponse = CONTEXT) {
  const r: Expected = resolveExpected(path, response, THRESHOLDS);
  assert.equal(r.status, "notFound", `${path} should be 404`);
  return r as Extract<Expected, { status: "notFound" }>;
}

const crumbs = (...labels: string[]) => labels;
const labelsOf = (r: Found) => r.breadcrumb.map((c) => c.label);

// ---- valid examples ------------------------------------------------------------

type Golden = {
  path: string;
  level: number;
  pattern: string;
  h1: string;
  intro: string;
  breadcrumb: string[];
  title: string;
  titlePage2: string;
  description: string;
};

const BASE = ["Beranda", "Semua Produk"];

const GOLDEN: Golden[] = [
  {
    path: "/products/aki",
    level: 1,
    pattern: "K",
    h1: "Aki",
    intro: "Rekomendasi Aki",
    breadcrumb: crumbs(...BASE, "Aki"),
    title: "Jual Aki Berkualitas Original | GS Astra ",
    titlePage2: "Jual Aki Berkualitas Original Halaman 2 | GS Astra ",
    description:
      "Belanja aki original untuk mobil dan motor: GS Astra, Incoe, dan lainnya. Bergaransi resmi, mulai Rp250.000.",
  },
  {
    path: "/products/aki/mobil",
    level: 2,
    pattern: "K/T",
    h1: "Aki Mobil",
    intro: "Rekomendasi Aki untuk Mobil",
    breadcrumb: crumbs(...BASE, "Aki", "Aki Mobil"),
    title: "Jual Aki Mobil Berkualitas Original | GS Astra ",
    titlePage2: "Jual Aki Mobil Berkualitas Original Halaman 2 | GS Astra ",
    description:
      "Cari aki untuk Mobil? Pilih aki original sesuai spesifikasi, bergaransi resmi, mulai Rp 250.000.",
  },
  {
    path: "/products/aki/gs-astra",
    level: 2,
    pattern: "K/P",
    h1: "Aki GS Astra",
    intro: "Rekomendasi Aki GS Astra",
    breadcrumb: crumbs(...BASE, "Aki", "Aki GS Astra"),
    title: "Jual Aki GS Astra Berkualitas Original | GS Astra ",
    titlePage2: "Jual Aki GS Astra Berkualitas Original Halaman 2 | GS Astra ",
    description:
      "Belanja aki GS Astra original untuk mobil dan motor. Bergaransi resmi, mulai Rp250.000.",
  },
  {
    path: "/products/aki/mobil/toyota",
    level: 3,
    pattern: "K/T/B",
    h1: "Aki Toyota",
    intro: "Rekomendasi Aki untuk Toyota",
    breadcrumb: crumbs(...BASE, "Aki", "Aki Mobil", "Aki Toyota"),
    title: "Jual Aki Toyota Berkualitas Original | GS Astra ",
    titlePage2: "Jual Aki Toyota Berkualitas Original Halaman 2 | GS Astra ",
    description:
      "Cari aki untuk Toyota? Pilih aki original sesuai spesifikasi, bergaransi resmi, mulai Rp 250.000.",
  },
  {
    path: "/products/aki/mobil/gs-astra",
    level: 3,
    pattern: "K/T/P",
    h1: "Aki Mobil GS Astra",
    intro: "Rekomendasi Aki GS Astra untuk Mobil",
    breadcrumb: crumbs(...BASE, "Aki", "Aki Mobil", "Aki Mobil GS Astra"),
    title: "Jual Aki Mobil GS Astra Berkualitas Original | GS Astra ",
    titlePage2: "Aki Mobil GS Astra Halaman 2 | GS Astra ",
    description:
      "Cari aki untuk Mobil GS Astra? Pilih 20+ aki original sesuai spesifikasi, bergaransi resmi, mulai Rp 250.000.",
  },
  {
    path: "/products/aki/mobil/toyota/avanza",
    level: 4,
    pattern: "K/T/B/M",
    h1: "Aki Toyota Avanza",
    intro: "Rekomendasi Aki untuk Toyota Avanza",
    breadcrumb: crumbs(...BASE, "Aki", "Aki Mobil", "Aki Toyota", "Aki Toyota Avanza"),
    title: "Jual Aki Toyota Avanza Berkualitas Original | GS Astra ",
    titlePage2: "Aki Toyota Avanza Halaman 2 | GS Astra ",
    description:
      "Cari aki untuk Toyota Avanza? Pilih aki original sesuai spesifikasi, bergaransi resmi, mulai Rp 250.000.",
  },
  {
    path: "/products/aki/mobil/toyota/gs-astra",
    level: 4,
    pattern: "K/T/B/P",
    h1: "Aki Toyota GS Astra",
    intro: "Rekomendasi Aki GS Astra untuk Toyota",
    breadcrumb: crumbs(...BASE, "Aki", "Aki Mobil", "Aki Toyota", "Aki Toyota GS Astra"),
    title: "Jual Aki Toyota GS Astra Berkualitas Original | GS Astra ",
    titlePage2: "Aki Toyota GS Astra Halaman 2 | GS Astra ",
    description:
      "Cari aki untuk Toyota GS Astra? Pilih 20+ aki original sesuai spesifikasi, bergaransi resmi, mulai Rp 250.000.",
  },
  {
    path: "/products/aki/mobil/toyota/avanza/gs-astra",
    level: 5,
    pattern: "K/T/B/M/P",
    h1: "Aki Toyota Avanza GS Astra",
    intro: "Rekomendasi Aki GS Astra untuk Toyota Avanza",
    breadcrumb: crumbs(
      ...BASE,
      "Aki",
      "Aki Mobil",
      "Aki Toyota",
      "Aki Toyota Avanza",
      "Aki Toyota Avanza GS Astra"
    ),
    title: "Aki Toyota Avanza GS Astra | GS Astra ",
    titlePage2: "Aki Toyota Avanza GS Astra Halaman 2 | GS Astra ",
    description:
      "Cari aki untuk Toyota Avanza GS Astra? Pilih 20+ aki original sesuai spesifikasi, bergaransi resmi, mulai Rp 250.000.",
  },
];

for (const g of GOLDEN) {
  test(`${g.pattern} ${g.path}`, () => {
    const r = ok(g.path);
    assert.equal(r.kind, "leveling");
    assert.equal(r.level, g.level);
    assert.equal(r.pattern, g.pattern);
    assert.equal(r.h1, g.h1);
    assert.equal(r.introTitle, g.intro);
    assert.deepEqual(labelsOf(r), g.breadcrumb);
    assert.equal(r.title, g.title);
    assert.equal(r.description, g.description);
    assert.equal(r.canonical, g.path);
    assert.equal(r.robots, "index, follow");

    // Every crumb links except the last one.
    assert.equal(r.breadcrumb.at(-1)!.href, undefined);
    assert.ok(r.breadcrumb.slice(0, -1).every((c) => c.href));

    const p2 = ok(`${g.path}?page=2`);
    assert.equal(p2.title, g.titlePage2);
    assert.equal(p2.description, `${g.description} (Halaman 2)`);
    assert.equal(p2.canonical, `${g.path}?page=2`);
  });
}

test("breadcrumb hrefs walk the path", () => {
  const r = ok("/products/aki/mobil/toyota/avanza/gs-astra");
  assert.deepEqual(
    r.breadcrumb.map((c) => c.href),
    [
      "/",
      "/products",
      "/products/aki",
      "/products/aki/mobil",
      "/products/aki/mobil/toyota",
      "/products/aki/mobil/toyota/avanza",
      undefined,
    ]
  );
});

test("root /products", () => {
  const r = ok("/products");
  assert.equal(r.kind, "products");
  assert.equal(r.level, 0);
  assert.equal(r.h1, "Semua Produk");
  assert.deepEqual(r.breadcrumb, []);
  assert.equal(r.title, "Produk Otomotif Original | GS Astra ");
  assert.equal(r.canonical, "/products");
});

test("brand page /products?brand=gs-astra", () => {
  const r = ok("/products?brand=gs-astra");
  assert.equal(r.kind, "brand");
  assert.equal(r.h1, "GS Astra");
  assert.deepEqual(labelsOf(r), ["Beranda", "Semua Produk", "GS Astra"]);
  assert.equal(r.title, "Jual Produk GS Astra Berkualitas Original | GS Astra ");
  assert.equal(r.canonical, "/products?brand=gs-astra");
  assert.equal(r.canonicalIsSelf, true);
});

// ---- canonical redirects (spec 8.3) --------------------------------------------

for (const [from, canonical] of [
  ["/products?brand=gs-astra&category=aki", "/products/aki/gs-astra"],
  ["/products?category=aki", "/products/aki"],
  ["/products?category=oli&page=2", "/products/oli?page=2"],
  ["/products?category=kampas-rem&brand=incoe", "/products/kampas-rem/incoe"],
  ["/products/aki?category=oli", "/products/aki"],
  ["/products?category=asdfgh", "/products"],
  ["/products/aki?brand=gs-astra", "/products/aki/gs-astra"],
  ["/products/aki?brand=gs-astra,incoe", "/products/aki"],
  ["/products/aki/mobil?page=2&sort=terlaris", "/products/aki/mobil?page=2"],
  ["/products/aki?page=1", "/products/aki"],
  ["/products/Aki/Mobil", "/products/aki/mobil"],
]) {
  test(`canonical ${from} → ${canonical}, no robots`, () => {
    const r = ok(from);
    assert.equal(r.canonical, canonical);
    assert.equal(r.canonicalIsSelf, false);
    assert.equal(r.robots, null);
  });
}

// ---- not found -----------------------------------------------------------------

for (const [path, reason] of [
  ["/products/mobil", "firstNotCategory"],
  ["/products/gs-astra", "firstNotCategory"],
  ["/products/aki/toyota", "vehicleBrandNeedsType"],
  ["/products/aki/mobil/avanza", "vehicleModelNeedsBrand"],
  ["/products/aki/gs-astra/mobil", "brandNotLast"],
  ["/products/aki/mobil/toyota/avanza/gs-astra/extra", "tooManySegments"],
  ["/products/aki/asdfgh", "unknownSlug"],
  ["/products/aki/motor/toyota", "notUnderParent"],
]) {
  test(`404 ${path} (${reason})`, () => {
    assert.equal(notFound(path).reason, reason);
  });
}

test("0 products without internalLink → 404, with internalLink → empty state noindex", () => {
  const empty = { ...CONTEXT, totalProducts: 0, outOfStock: 0 };
  assert.equal(
    notFound("/products/aki", { ...empty, internalLink: false }).reason,
    "emptyWithoutInternalLink"
  );
  const r = ok("/products/aki", empty);
  assert.equal(r.robots, "noindex, follow");
  assert.ok(r.notes.some((n) => n.key === "emptyState"));
});

// ---- slug suffix (staging "mobil-1") -------------------------------------------

test("mobil-1 matches Mobil and stays in the canonical", () => {
  const r = ok("/products/aki/mobil-1/toyota");
  assert.equal(r.pattern, "K/T/B");
  assert.equal(r.h1, "Aki Toyota");
  assert.equal(r.canonical, "/products/aki/mobil-1/toyota");
  assert.ok(r.notes.some((n) => n.key === "slugSuffixMatched"));
});

// ---- robots (spec 8.4) ---------------------------------------------------------

test("price filter → noindex, kept in canonical", () => {
  const r = ok("/products/aki?priceMin=100000");
  assert.equal(r.canonical, "/products/aki?priceMin=100000");
  assert.equal(r.robots, "noindex, follow");
});

test("priceMin=0 is not a filter", () => {
  const r = ok("/products/aki?priceMin=0");
  assert.equal(r.canonical, "/products/aki");
  assert.equal(r.robots, null);
});

test("fewer than 3 products → noindex", () => {
  assert.equal(ok("/products/aki", { ...CONTEXT, totalProducts: 2, outOfStock: 0 }).robots, "noindex, follow");
});

test("OOS validation on: out of stock ≥ 50% → noindex, follow", () => {
  const on = (outOfStock: number) =>
    resolveExpected("/products/aki", { ...CONTEXT, totalProducts: 10, outOfStock }, THRESHOLDS, {
      validateOutOfStock: true,
    }) as Found;
  assert.equal(on(5).robots, "noindex, follow");
  assert.equal(on(4).robots, "index, follow");
});

test("OOS validation off (default): indexed even when 100% out of stock", () => {
  assert.equal(ok("/products/aki", { ...CONTEXT, totalProducts: 10, outOfStock: 10 }).robots, "index, follow");
  assert.equal(ok("/products/aki", { ...CONTEXT, totalProducts: 10, outOfStock: 5 }).robots, "index, follow");
});

// ---- brand scoring → title suffix ----------------------------------------------

test("rankBrands orders by best product score, ties keep first appearance", () => {
  assert.deepEqual(
    rankBrands([
      { brand: "GS Astra", score: 70 },
      { brand: "incoe", score: 95 },
      { brand: "GS Astra", score: 90 },
      { brand: "Aspira", score: 90 },
      { brand: "  ", score: 99 },
      { brand: "Bosch", score: Number.NaN },
    ]),
    [
      { name: "Incoe", score: 95 },
      { name: "GS Astra", score: 90 },
      { name: "Aspira", score: 90 },
    ]
  );
});

test("/products/aki with Incoe on top: suffix and description lead with Incoe", () => {
  const r = ok("/products/aki", {
    ...CONTEXT,
    products: [
      { brand: "Incoe", score: 95 },
      { brand: "GS Astra", score: 90 },
      { brand: "Aspira", score: 60 },
    ],
  });
  assert.equal(r.title, "Jual Aki Berkualitas Original | Incoe ");
  assert.equal(
    r.description,
    "Belanja aki original untuk mobil dan motor: Incoe, GS Astra, dan lainnya. Bergaransi resmi, mulai Rp250.000."
  );
});

test("no scored products → suffix falls back to Astra Otoparts", () => {
  const r = ok("/products/aki", { ...CONTEXT, products: [] });
  assert.equal(r.title, "Jual Aki Berkualitas Original | Astra Otoparts ");
  assert.equal(
    r.description,
    "Belanja aki original untuk mobil dan motor. Bergaransi resmi, mulai Rp250.000."
  );
});

test("a long suffix brand forces word truncation with …, suffix intact", () => {
  const r = ok("/products/kampas-rem/gs-astra?page=12", {
    ...CONTEXT,
    products: [{ brand: "Federal Oil", score: 1 }],
  });
  assert.ok(r.title.length <= 60, r.title);
  assert.ok(r.title.endsWith("… Halaman 12 | Federal Oil "), r.title);
});

// ---- search --------------------------------------------------------------------

test("search: canonical /products, noindex follow, no length limit", () => {
  const r = ok("/products?search=aki mobil");
  assert.equal(r.kind, "search");
  assert.equal(r.title, "Pencarian Aki Mobil | GS Astra ");
  assert.equal(r.canonical, "/products");
  assert.equal(r.robots, "noindex, follow");
});
