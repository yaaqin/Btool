// Rules for /seo-development: given a /products path and a mocked listing
// response, work out what the PLP is expected to serve — 404 or not, H1,
// breadcrumb, title, description, robots, canonical. Pure functions only,
// so the same rules can be lifted into (or checked against) the real
// frontend.
//
// Follows "PLP 5 Level — Acuan Teknis Path, Data, dan SEO" v1.0 and its
// plp-5-level-examples.json; scripts/seo-development.test.ts checks every
// example from that file.

import {
  FALLBACK_SUFFIX_BRAND,
  MAX_SEGMENTS,
  brands,
  categories,
  sortOptions,
  vehicleTypes,
} from "@/content/seo-development";

export type Thresholds = {
  // Longest title allowed, suffix included. Search titles are exempt.
  titleMaxLength: number;
  // Fewer products than this → noindex.
  minProducts: number;
  // Out-of-stock share (0–100) at or above which the page gets "noindex, follow".
  maxOutOfStockPercent: number;
};

export type ScoredProduct = { brand: string; score: number };

export type ListingResponse = {
  totalProducts: number;
  outOfStock: number;
  minPrice: number;
  // Whether BE sent internalLink. Decides 404 vs empty state at 0 products.
  internalLink: boolean;
  // Products with their ranking score; brands are ranked from these.
  products: ScoredProduct[];
};

export type ResolveOptions = {
  // On: out of stock ≥ maxOutOfStockPercent → "noindex, follow". Off (default):
  // out of stock is ignored, so even a fully out-of-stock page is indexed.
  validateOutOfStock?: boolean;
};

export type RankedBrand = { name: string; score: number };

export type Robots = "index, follow" | "noindex, follow" | null;

export type LevelType = "category" | "vehicleType" | "vehicleBrand" | "vehicleModel" | "brand";

const LEVEL_CODE: Record<LevelType, string> = {
  category: "K",
  vehicleType: "T",
  vehicleBrand: "B",
  vehicleModel: "M",
  brand: "P",
};

export type Level = {
  type: LevelType;
  slug: string;
  name: string;
  pageName: string;
  href: string;
};

export type Crumb = { label: string; href?: string };

export type PageKind = "products" | "brand" | "leveling" | "search";
export type TitleTemplate = "products" | "brand" | "category" | "vehicle" | "vehicleShort" | "search";
export type DescriptionTemplate =
  | "products"
  | "category"
  | "categoryBrand"
  | "vehicle"
  | "brand"
  | "search";

export type NotFoundReason =
  | "tooManySegments"
  | "firstNotCategory"
  | "brandNotLast"
  | "vehicleBrandNeedsType"
  | "vehicleModelNeedsBrand"
  | "notUnderParent"
  | "wrongOrder"
  | "unknownSlug"
  | "emptyWithoutInternalLink";

// Notes and errors are returned as keys + params, not sentences, so the UI
// can show them in the viewer's language. The generated title/description
// stay Indonesian: they're the site's own content.
export type NoteKey =
  | "invalidPage"
  | "unknownSort"
  | "search"
  | "slugSuffixMatched"
  | "categoryQueryPromoted"
  | "categoryQueryIgnored"
  | "unknownCategoryQuery"
  | "brandQueryPromoted"
  | "brandQueryIgnored"
  | "unknownBrandQuery"
  | "multiBrand"
  | "vehicleQueryIgnored"
  | "notLowercase"
  | "sortVariant"
  | "pageOneVariant"
  | "variant"
  | "robotsPriceFilter"
  | "robotsTooFew"
  | "robotsOutOfStock"
  | "robotsIndex"
  | "robotsIndexOosSkipped"
  | "emptyState"
  | "topBrandsRanked"
  | "topBrandsEmpty"
  | "titleShortVersion"
  | "titleTruncated"
  | "titleStillLong";

export type Note = { key: NoteKey; params?: Record<string, string | number> };

export type PathError = "mustStartWithSlash" | "productsOnly";

export type NotFound = {
  status: "notFound";
  reason: NotFoundReason;
  params: Record<string, string | number>;
  notes: Note[];
};

export type Found = {
  status: "ok";
  kind: PageKind;
  // 0 = root, 1–5 = number of segments, null for brand page / search.
  level: number | null;
  // Segment codes, e.g. "K/T/B/M/P". Empty for root, brand page, search.
  pattern: string;
  levels: Level[];
  h1: string | null;
  introTitle: string | null;
  breadcrumb: Crumb[];
  title: string;
  titleTemplate: TitleTemplate;
  titleLimitApplies: boolean;
  description: string;
  descriptionTemplate: DescriptionTemplate;
  robots: Robots;
  canonical: string;
  canonicalIsSelf: boolean;
  internalLink: boolean;
  topBrands: RankedBrand[];
  notes: Note[];
};

export type Expected = Found | NotFound;

const PRODUCTS = "/products";
const PRICE_PARAMS = ["price", "priceMin", "priceMax"];
const DEFAULT_DESCRIPTION =
  "Temukan produk dan sparepart original pilihan terbaik dengan garansi resmi hanya di Astra Otopart.";

// ---- path / query helpers ---------------------------------------------------

export function validatePath(path: string): PathError | null {
  if (!path.startsWith("/")) return "mustStartWithSlash";
  if (!/^\/products(?=$|[/?])/i.test(path)) return "productsOnly";
  return null;
}

function splitPath(path: string): [string, string] {
  const i = path.indexOf("?");
  return i === -1 ? [path, ""] : [path.slice(0, i), path.slice(i + 1)];
}

// URLSearchParams.toString() would escape the comma in brand=a,b; keep it
// readable since that's how the URLs are written on the site.
function serializeQuery(params: URLSearchParams): string {
  const parts: string[] = [];
  params.forEach((value, key) => {
    parts.push(
      `${encodeURIComponent(key)}=${encodeURIComponent(value).replace(/%2C/gi, ",")}`
    );
  });
  return parts.join("&");
}

export function getQueryParam(path: string, key: string): string | null {
  return new URLSearchParams(splitPath(path)[1]).get(key);
}

// Sets (or, with null, removes) one query param, keeping the others and
// their order as the user typed them.
export function setQueryParam(path: string, key: string, value: string | null): string {
  const [pathname, query] = splitPath(path);
  const params = new URLSearchParams(query);
  if (value === null) params.delete(key);
  else params.set(key, value);
  const next = serializeQuery(params);
  return next ? `${pathname}?${next}` : pathname;
}

// Page number from the path; anything missing or invalid counts as page 1.
export function getPage(path: string): number {
  const raw = getQueryParam(path, "page");
  const n = raw === null ? NaN : Number(raw);
  return Number.isInteger(n) && n >= 1 ? n : 1;
}

function splitList(value: string | null): string[] {
  if (!value) return [];
  return [
    ...new Set(
      value
        .split(",")
        .map((v) => v.trim().toLowerCase())
        .filter(Boolean)
    ),
  ];
}

function titleCase(text: string): string {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");
}

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function formatRupiah(value: number, { spaced = false } = {}): string {
  return `Rp${spaced ? " " : ""}${Math.max(0, Math.round(value)).toLocaleString("id-ID")}`;
}

// Rounds the in-stock count down to 20, 50, 100, 150, then every 50, so the
// description doesn't change on every stock movement. 20 or fewer → no
// number at all.
function choiceBucket(inStock: number): number | null {
  if (inStock <= 20) return null;
  if (inStock < 50) return 20;
  if (inStock < 100) return 50;
  return Math.floor(inStock / 50) * 50;
}

// ---- brand scoring ----------------------------------------------------------

// Brands ordered by their best-scoring product. Ties keep the order the
// brand first appears in. Known product brands get their catalog name.
export function rankBrands(products: ScoredProduct[]): RankedBrand[] {
  const best = new Map<string, { name: string; score: number; first: number }>();
  products.forEach((p, i) => {
    const raw = p.brand.trim();
    if (!raw || !Number.isFinite(p.score)) return;
    const key = slugify(raw);
    if (!key) return;
    const current = best.get(key);
    if (!current) {
      best.set(key, { name: brands[key] ?? raw, score: p.score, first: i });
    } else if (p.score > current.score) {
      current.score = p.score;
    }
  });
  return [...best.values()]
    .sort((a, b) => b.score - a.score || a.first - b.first)
    .map(({ name, score }) => ({ name, score }));
}

// ---- segment resolver -------------------------------------------------------

// Exact slug first; then without a trailing "-N" (staging has "mobil-1").
function matchSlug<T>(slug: string, options: Record<string, T>): string | undefined {
  if (Object.hasOwn(options, slug)) return slug;
  const stripped = slug.replace(/-\d+$/, "");
  return stripped !== slug && Object.hasOwn(options, stripped) ? stripped : undefined;
}

const isVehicleBrandAnywhere = (slug: string) =>
  Object.values(vehicleTypes).some((t) => matchSlug(slug, t.brands));
const isVehicleModelAnywhere = (slug: string) =>
  Object.values(vehicleTypes).some((t) =>
    Object.values(t.brands).some((b) => matchSlug(slug, b.models))
  );

type Resolved = {
  type: LevelType;
  slug: string; // as typed (lowercased), used for hrefs and canonical
  key: string; // catalog key it matched
  name: string;
};

type ResolveResult =
  | { ok: true; levels: Resolved[]; suffixMatches: Resolved[] }
  | { ok: false; reason: NotFoundReason; slug: string };

// resolveSegmentLevels: K first, then T → B → M in order, P (product brand)
// allowed after any of them but only as the last segment. At each position
// the next vehicle level is tried before product brand.
export function resolveSegments(segments: string[]): ResolveResult {
  if (segments.length > MAX_SEGMENTS) {
    return { ok: false, reason: "tooManySegments", slug: segments[MAX_SEGMENTS] };
  }
  const levels: Resolved[] = [];
  const suffixMatches: Resolved[] = [];
  const push = (type: LevelType, slug: string, key: string, name: string) => {
    const level = { type, slug, key, name };
    levels.push(level);
    if (key !== slug) suffixMatches.push(level);
  };

  const [first, ...rest] = segments;
  const cat = matchSlug(first, categories);
  if (!cat) return { ok: false, reason: "firstNotCategory", slug: first };
  push("category", first, cat, categories[cat]);

  let typeKey: string | undefined;
  let brandKey: string | undefined;

  for (const seg of rest) {
    const state = levels[levels.length - 1].type;
    if (state === "brand") return { ok: false, reason: "brandNotLast", slug: seg };

    if (state === "category") {
      const k = matchSlug(seg, vehicleTypes);
      if (k) {
        typeKey = k;
        push("vehicleType", seg, k, vehicleTypes[k].name);
        continue;
      }
    } else if (state === "vehicleType" && typeKey) {
      const k = matchSlug(seg, vehicleTypes[typeKey].brands);
      if (k) {
        brandKey = k;
        push("vehicleBrand", seg, k, vehicleTypes[typeKey].brands[k].name);
        continue;
      }
    } else if (state === "vehicleBrand" && typeKey && brandKey) {
      const models = vehicleTypes[typeKey].brands[brandKey].models;
      const k = matchSlug(seg, models);
      if (k) {
        push("vehicleModel", seg, k, models[k]);
        continue;
      }
    }

    const p = matchSlug(seg, brands);
    if (p) {
      push("brand", seg, p, brands[p]);
      continue;
    }

    // Nothing fits here; say why as precisely as we can.
    let reason: NotFoundReason = "unknownSlug";
    if (matchSlug(seg, vehicleTypes) || matchSlug(seg, categories)) {
      reason = "wrongOrder";
    } else if (isVehicleBrandAnywhere(seg)) {
      reason =
        state === "category"
          ? "vehicleBrandNeedsType"
          : state === "vehicleType"
            ? "notUnderParent"
            : "wrongOrder";
    } else if (isVehicleModelAnywhere(seg)) {
      reason =
        state === "category" || state === "vehicleType"
          ? "vehicleModelNeedsBrand"
          : state === "vehicleBrand"
            ? "notUnderParent"
            : "wrongOrder";
    }
    return { ok: false, reason, slug: seg };
  }
  return { ok: true, levels, suffixMatches };
}

// vehicleName: "brand model" once a vehicle brand is known (the type is
// dropped), otherwise the type name.
function vehicleNameOf(levels: Resolved[]): string {
  const brand = levels.find((l) => l.type === "vehicleBrand");
  if (brand) {
    const model = levels.find((l) => l.type === "vehicleModel");
    return [brand.name, model?.name].filter(Boolean).join(" ");
  }
  return levels.find((l) => l.type === "vehicleType")?.name ?? "";
}

function pageNameOf(levels: Resolved[]): string {
  const cat = levels.find((l) => l.type === "category")?.name;
  const brand = levels.find((l) => l.type === "brand")?.name;
  return [cat, vehicleNameOf(levels), brand].filter(Boolean).join(" ");
}

// ---- title ------------------------------------------------------------------

// Cuts the dynamic part word by word and adds "…" until it fits; the tail
// (" Halaman N | {brand} ") is never cut.
function fitTitle(dynamic: string, tail: string, max: number): { title: string; truncated: boolean } {
  if ((dynamic + tail).length <= max) return { title: dynamic + tail, truncated: false };
  const words = dynamic.split(" ");
  while (words.length > 1) {
    words.pop();
    const candidate = `${words.join(" ")}…${tail}`;
    if (candidate.length <= max) return { title: candidate, truncated: true };
  }
  return { title: `${words[0]}…${tail}`, truncated: true };
}

// ---- main -------------------------------------------------------------------

export function resolveExpected(
  path: string,
  response: ListingResponse,
  thresholds: Thresholds,
  { validateOutOfStock = false }: ResolveOptions = {}
): Expected {
  const notes: Note[] = [];
  const [rawPathname, query] = splitPath(path);
  const params = new URLSearchParams(query);
  const page = getPage(path);
  const inStock = Math.max(0, response.totalProducts - response.outOfStock);

  const topBrands = rankBrands(response.products);
  const suffixBrand = topBrands[0]?.name ?? FALLBACK_SUFFIX_BRAND;
  // The site's suffix is " | {brand} ", trailing space included.
  const tail = `${page >= 2 ? ` Halaman ${page}` : ""} | ${suffixBrand} `;
  const descPage = page >= 2 ? ` (Halaman ${page})` : "";

  const rawPage = params.get("page");
  if (rawPage !== null && String(page) !== rawPage) {
    notes.push({ key: "invalidPage", params: { value: rawPage } });
  }
  const sort = params.get("sort");
  if (sort !== null && !sortOptions.some((o) => o.value === sort)) {
    notes.push({ key: "unknownSort", params: { value: sort } });
  }
  if (topBrands.length) {
    notes.push({
      key: "topBrandsRanked",
      params: { brands: topBrands.map((b) => `${b.name} (${b.score})`).join(", ") },
    });
  } else {
    notes.push({ key: "topBrandsEmpty", params: { fallback: FALLBACK_SUFFIX_BRAND } });
  }

  // Search wins over everything else: a free-text result list, not a PLP.
  const search = params.get("search")?.trim();
  if (search) {
    notes.push({ key: "search" });
    return {
      status: "ok",
      kind: "search",
      level: null,
      pattern: "",
      levels: [],
      h1: null,
      introTitle: null,
      breadcrumb: [],
      title: `Pencarian ${titleCase(search)}${tail}`,
      titleTemplate: "search",
      titleLimitApplies: false,
      description: `Hasil pencarian untuk ${search}. ${DEFAULT_DESCRIPTION}${descPage}`,
      descriptionTemplate: "search",
      robots: "noindex, follow",
      canonical: PRODUCTS,
      canonicalIsSelf: path === PRODUCTS,
      internalLink: false,
      topBrands,
      notes,
    };
  }

  // --- Resolve the path segments. ---
  const typedSegments = rawPathname.split("/").filter(Boolean).slice(1);
  const segments = typedSegments.map((s) => s.toLowerCase());
  const isLowercase = typedSegments.every((s, i) => s === segments[i]);

  let resolved: Resolved[] = [];
  if (segments.length) {
    const result = resolveSegments(segments);
    if (!result.ok) {
      return { status: "notFound", reason: result.reason, params: { slug: result.slug }, notes };
    }
    resolved = result.levels;
    for (const l of result.suffixMatches) {
      notes.push({ key: "slugSuffixMatched", params: { slug: l.slug, name: l.name } });
    }
  }

  // --- Fold ?category= and ?brand= into the official (canonical) URL. ---
  let official = resolved;
  let brandPage: string | undefined; // product brand key for /products?brand=

  const queryCategory = params.get("category")?.trim().toLowerCase();
  if (queryCategory) {
    if (official.length) {
      notes.push({ key: "categoryQueryIgnored" });
    } else {
      const k = matchSlug(queryCategory, categories);
      if (k) {
        official = [{ type: "category", slug: queryCategory, key: k, name: categories[k] }];
        notes.push({ key: "categoryQueryPromoted", params: { slug: queryCategory } });
      } else {
        notes.push({ key: "unknownCategoryQuery", params: { slug: queryCategory } });
      }
    }
  }

  const queryBrands = splitList(params.get("brand"));
  const hasPathBrand = official.some((l) => l.type === "brand");
  if (queryBrands.length > 1) {
    notes.push({ key: "multiBrand" });
  } else if (queryBrands.length === 1) {
    const slug = queryBrands[0];
    const k = matchSlug(slug, brands);
    if (!k) {
      notes.push({ key: "unknownBrandQuery", params: { slug } });
    } else if (hasPathBrand) {
      notes.push({ key: "brandQueryIgnored" });
    } else if (official.length) {
      official = [...official, { type: "brand", slug, key: k, name: brands[k] }];
      notes.push({ key: "brandQueryPromoted", params: { slug } });
    } else {
      brandPage = slug;
    }
  }
  if (params.has("vehicle")) notes.push({ key: "vehicleQueryIgnored" });

  // --- Canonical: official path + price filters + page ≥ 2. ---
  const kept = new URLSearchParams();
  if (brandPage) kept.set("brand", brandPage);
  let hasPriceFilter = false;
  params.forEach((value, key) => {
    if (PRICE_PARAMS.includes(key) && Number(value) > 0) {
      kept.set(key, value);
      hasPriceFilter = true;
    }
  });
  if (page >= 2) kept.set("page", String(page));
  const base = official.length ? `${PRODUCTS}/${official.map((l) => l.slug).join("/")}` : PRODUCTS;
  const keptQuery = serializeQuery(kept);
  const canonical = keptQuery ? `${base}?${keptQuery}` : base;
  const canonicalIsSelf = canonical === path;

  const isLeveling = official.length > 0;
  if (isLeveling && response.totalProducts === 0 && !response.internalLink) {
    return { status: "notFound", reason: "emptyWithoutInternalLink", params: {}, notes };
  }

  // --- Robots: only on a self-canonical, lowercase URL. ---
  let robots: Robots = null;
  const oosPercent =
    response.totalProducts > 0 ? (response.outOfStock / response.totalProducts) * 100 : 0;
  if (canonicalIsSelf && isLowercase) {
    if (hasPriceFilter) {
      robots = "noindex, follow";
      notes.push({ key: "robotsPriceFilter" });
    } else if (response.totalProducts < thresholds.minProducts) {
      robots = "noindex, follow";
      notes.push({
        key: "robotsTooFew",
        params: { total: response.totalProducts, min: thresholds.minProducts },
      });
    } else if (validateOutOfStock && oosPercent >= thresholds.maxOutOfStockPercent) {
      robots = "noindex, follow";
      notes.push({
        key: "robotsOutOfStock",
        params: { percent: Math.round(oosPercent), max: thresholds.maxOutOfStockPercent },
      });
    } else if (!validateOutOfStock) {
      robots = "index, follow";
      notes.push({
        key: "robotsIndexOosSkipped",
        params: { total: response.totalProducts, min: thresholds.minProducts, percent: Math.round(oosPercent) },
      });
    } else {
      robots = "index, follow";
      notes.push({
        key: "robotsIndex",
        params: {
          total: response.totalProducts,
          min: thresholds.minProducts,
          percent: Math.round(oosPercent),
          max: thresholds.maxOutOfStockPercent,
        },
      });
    }
  } else {
    if (!isLowercase) notes.push({ key: "notLowercase" });
    if (sort !== null) notes.push({ key: "sortVariant" });
    if (rawPage === "1") notes.push({ key: "pageOneVariant" });
    notes.push({ key: "variant" });
  }
  if (isLeveling && response.totalProducts === 0) notes.push({ key: "emptyState" });

  // --- UI + metadata, from the official entities. ---
  const levels: Level[] = official.map((l, i) => {
    const upTo = official.slice(0, i + 1);
    return {
      type: l.type,
      slug: l.slug,
      name: l.name,
      pageName: pageNameOf(upTo),
      href: `${PRODUCTS}/${upTo.map((x) => x.slug).join("/")}`,
    };
  });

  const price = formatRupiah(response.minPrice);
  const bucket = choiceBucket(inStock);
  const max = thresholds.titleMaxLength;

  let kind: PageKind;
  let h1: string | null;
  let introTitle: string | null = null;
  let breadcrumb: Crumb[];
  let dynamic: string;
  let titleTemplate: TitleTemplate;
  let description: string;
  let descriptionTemplate: DescriptionTemplate;

  if (isLeveling) {
    kind = "leveling";
    const catName = official[0].name;
    const catLower = catName.toLowerCase();
    const brandName = official.find((l) => l.type === "brand")?.name;
    const vehicleName = vehicleNameOf(official);

    h1 = levels[levels.length - 1].pageName;
    const what = [catName, brandName].filter(Boolean).join(" ");
    introTitle = `Rekomendasi ${what}${vehicleName ? ` untuk ${vehicleName}` : ""}`;
    breadcrumb = [
      { label: "Beranda", href: "/" },
      { label: "Semua Produk", href: PRODUCTS },
      ...levels.map((l, i) =>
        i === levels.length - 1 ? { label: l.pageName } : { label: l.pageName, href: l.href }
      ),
    ];

    if (vehicleName) {
      const entities = [catName, vehicleName, brandName].filter(Boolean).join(" ");
      dynamic = `Jual ${entities} Berkualitas Original`;
      titleTemplate = "vehicle";
      if ((dynamic + tail).length > max) {
        dynamic = entities;
        titleTemplate = "vehicleShort";
        notes.push({ key: "titleShortVersion", params: { max } });
      }
      const count = brandName && bucket ? `${bucket}+ ` : "";
      const forWhat = [vehicleName, brandName].filter(Boolean).join(" ");
      description = `Cari ${catLower} untuk ${forWhat}? Pilih ${count}${catLower} original sesuai spesifikasi, bergaransi resmi, mulai ${formatRupiah(response.minPrice, { spaced: true })}.`;
      descriptionTemplate = "vehicle";
    } else {
      dynamic = `Jual ${what} Berkualitas Original`;
      titleTemplate = "category";
      if (brandName) {
        description = `Belanja ${catLower} ${brandName} original untuk mobil dan motor. Bergaransi resmi, mulai ${price}.`;
        descriptionTemplate = "categoryBrand";
      } else {
        const list = topBrands.slice(0, 2).map((b) => b.name).join(", ");
        description = `Belanja ${catLower} original untuk mobil dan motor${list ? `: ${list}, dan lainnya` : ""}. Bergaransi resmi, mulai ${price}.`;
        descriptionTemplate = "category";
      }
    }
  } else if (brandPage) {
    kind = "brand";
    const brandName = brands[matchSlug(brandPage, brands)!];
    h1 = brandName;
    breadcrumb = [
      { label: "Beranda", href: "/" },
      { label: "Semua Produk", href: PRODUCTS },
      { label: brandName },
    ];
    dynamic = `Jual Produk ${brandName} Berkualitas Original`;
    titleTemplate = "brand";
    const choices = bucket ? `${bucket}+ pilihan bergaransi resmi` : "Bergaransi resmi";
    description = `Belanja produk ${brandName} original untuk mobil dan motor. ${choices}, mulai ${price}.`;
    descriptionTemplate = "brand";
  } else {
    kind = "products";
    h1 = "Semua Produk";
    breadcrumb = [];
    dynamic = "Produk Otomotif Original";
    titleTemplate = "products";
    description = DEFAULT_DESCRIPTION;
    descriptionTemplate = "products";
  }

  const { title, truncated } = fitTitle(dynamic, tail, max);
  if (truncated) notes.push({ key: "titleTruncated", params: { max } });
  if (title.length > max) notes.push({ key: "titleStillLong", params: { length: title.length } });

  return {
    status: "ok",
    kind,
    level: isLeveling ? official.length : brandPage ? null : 0,
    pattern: official.map((l) => LEVEL_CODE[l.type]).join("/"),
    levels,
    h1,
    introTitle,
    breadcrumb,
    title,
    titleTemplate,
    titleLimitApplies: true,
    description: description + descPage,
    descriptionTemplate,
    robots,
    canonical,
    canonicalIsSelf,
    internalLink: (isLeveling || Boolean(brandPage)) && response.internalLink,
    topBrands,
    notes,
  };
}
