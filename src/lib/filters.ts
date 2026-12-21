import { priceNumber, type Product } from "./products";

/** Sort options. The design lists Featured and the two price sorts; SPEC.md 6.5 adds Newest. */
export const SORTS = [
  { key: "featured", label: "Featured" },
  { key: "newest", label: "Newest" },
  { key: "price-asc", label: "Price: low to high" },
  { key: "price-desc", label: "Price: high to low" },
] as const;
export type SortKey = (typeof SORTS)[number]["key"];

/** Price bands, labelled as in the category design. The key is what goes in the URL. */
export const PRICE_BANDS = [
  { key: "0-5", label: "Under Rs.5,000", min: 0, max: 4999 },
  { key: "5-15.5", label: "Rs.5,000–15,500", min: 5000, max: 15500 },
  { key: "15.5-30", label: "Rs.15,501–30,000", min: 15501, max: 30000 },
  { key: "30-", label: "Rs.30,000+", min: 30001, max: Infinity },
] as const;

export type Filters = { sort: SortKey; price: string[]; colour: string[]; type: string[] };
export const NO_FILTERS: Filters = { sort: "featured", price: [], colour: [], type: [] };

const list = (v: string | null) => (v ? v.split(",").filter(Boolean) : []);

/** ?type=crystal&sort=price-asc&price=5-15.5&colour=gold (SPEC.md 6.5: filters live in the URL). */
export function parseFilters(search: string): Filters {
  const q = new URLSearchParams(search);
  const sort = SORTS.some((s) => s.key === q.get("sort")) ? (q.get("sort") as SortKey) : "featured";
  return {
    sort,
    price: list(q.get("price")).filter((k) => PRICE_BANDS.some((b) => b.key === k)),
    colour: list(q.get("colour")).map((c) => c.toLowerCase()),
    type: list(q.get("type")).map((t) => t.toLowerCase()),
  };
}

export function filtersToSearch(f: Filters): string {
  const q = new URLSearchParams();
  if (f.type.length) q.set("type", f.type.join(","));
  if (f.sort !== "featured") q.set("sort", f.sort);
  if (f.price.length) q.set("price", f.price.join(","));
  if (f.colour.length) q.set("colour", f.colour.join(","));
  const s = q.toString();
  return s ? `?${s}` : "";
}

export const filterCount = (f: Filters) => f.price.length + f.colour.length + f.type.length;

const inBand = (p: Product, key: string) => {
  const b = PRICE_BANDS.find((x) => x.key === key);
  const n = priceNumber(p.price);
  return !!b && n >= b.min && n <= b.max;
};

const matches = (p: Product, f: Filters) =>
  (!f.price.length || f.price.some((k) => inBand(p, k))) &&
  (!f.colour.length || p.colours.some((c) => f.colour.includes(c.name.toLowerCase()))) &&
  (!f.type.length || (p.type !== null && f.type.includes(p.type.toLowerCase())));

/** Filter and sort. Sold-out bags stay visible but always come after the ones in stock. */
export function applyFilters(products: Product[], f: Filters): Product[] {
  const shown = products.map((p, i) => ({ p, i })).filter(({ p }) => matches(p, f));
  const price = (p: Product) => priceNumber(p.price) || Infinity; // [PRICE] bags sort last
  shown.sort((a, b) => {
    if (a.p.soldOut !== b.p.soldOut) return a.p.soldOut ? 1 : -1;
    if (f.sort === "price-asc") return price(a.p) - price(b.p) || a.i - b.i;
    if (f.sort === "price-desc") return (priceNumber(b.p.price) - priceNumber(a.p.price)) || a.i - b.i;
    if (f.sort === "newest") return Number(b.p.isNew) - Number(a.p.isNew) || a.i - b.i;
    return a.i - b.i;
  });
  return shown.map(({ p }) => p);
}

/** Options for the panel, built from the bags in this collection. */
export function filterOptions(products: Product[]) {
  const colours = new Map<string, { label: string; hex: string }>();
  for (const p of products) for (const c of p.colours) if (!colours.has(c.name.toLowerCase())) colours.set(c.name.toLowerCase(), { label: c.name, hex: c.hex });
  const types = [...new Set(products.map((p) => p.type).filter((t): t is string => !!t))].sort(); // Crystal, Metal
  return {
    prices: PRICE_BANDS.map((b) => ({ ...b, count: products.filter((p) => inBand(p, b.key)).length })),
    colours: [...colours.entries()].map(([key, c]) => ({ key, ...c })),
    types: types.map((t) => ({ key: t.toLowerCase(), label: t, count: products.filter((p) => p.type === t).length })),
  };
}
