// Rewrites src/data/products.ts (what the storefront shows until Phase 5 reads Supabase live).
//   - bags in listings/products.json come from that file (names, prices, colours, swatches, photos, details)
//   - every other active bag comes from the Supabase catalogue
// Run after scripts/import-listings.mjs:   node scripts/gen-catalogue-data.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const env = Object.fromEntries(
  readFileSync(join(ROOT, ".env"), "utf8").split("\n").filter((l) => l.includes("=") && !l.startsWith("#"))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim().replace(/^"|"$/g, "")]),
);
const h = { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`, "Content-Type": "application/json" };
const base = `${env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/`;
const get = async (p) => {
  const r = await fetch(base + p, { headers: h });
  if (!r.ok) throw new Error(`${p}: ${await r.text()}`);
  return r.json();
};
const rs = (n) => "Rs." + n.toLocaleString("en-US");
const SITE_CAT = { "fancy-clutches": "fancy-clutches", "cross-body": "cross-body", "cross-body-bags": "cross-body", "premium-bags": "premium-bags", totes: "totes" };
const ROW = { "fancy-clutches": "crystal", "cross-body": "crossBody", "premium-bags": "premium", totes: "totes" };

const listings = JSON.parse(readFileSync(join(ROOT, "listings/products.json"), "utf8")).products.filter((p) => p.is_active !== false);
const listed = new Set(listings.map((p) => p.slug));
// New Arrivals: the first six bags the listings mark as new. A bag shows in one home row only.
const NEW_ROW = listings.filter((p) => p.is_new).map((p) => p.slug).slice(0, 6);

const out = [];
const category = {};

const listingImages = JSON.parse(readFileSync(join(ROOT, "scripts/data/listing-images.json"), "utf8"));

// 1. Bags from the listings file
for (const j of listings) {
  const all = listingImages[j.slug]; // written by import-listings.mjs: [{url, colour}]
  if (!all) throw new Error(`${j.slug}: run scripts/import-listings.mjs first`);
  // Group photo, then each colour's own photo, then extra angles while there are 6 or fewer (the card browses all of them).
  const firsts = all.filter((s, i) => all.findIndex((x) => x.colour === s.colour) === i);
  const extras = all.filter((s) => !firsts.includes(s));
  const shots = [...firsts, ...extras.slice(0, Math.max(0, 6 - firsts.length))];
  const images = shots.map((s) => s.url);
  const colours = j.colours.map((c) => {
    const at = shots.findIndex((s) => s.colour === c.name);
    return { name: c.name, hex: c.hex, ...(c.swatch ? { swatch: c.swatch } : {}), images: [], ...(at >= 0 ? { cover: images[at] } : {}) };
  });
  category[j.slug] = SITE_CAT[j.category];
  out.push({
    slug: j.slug,
    name: j.name,
    price: j.price_pkr ? rs(j.price_pkr) : "[PRICE]",
    compareAt: j.compare_at_pkr && j.compare_at_pkr > j.price_pkr ? rs(j.compare_at_pkr) : null,
    tags: j.is_new ? ["New"] : [],
    soldOut: false, // stock is not confirmed: blank stock is never "sold out"
    images,
    colours,
    iconTone: "dark",
    ...(j.description ? { description: j.description } : {}),
    ...(j.details?.length ? { details: j.details } : {}),
    ...(j.type ? { type: j.type } : {}),
  });
}

// 2. Every other active bag, from Supabase
await fetch(base + "products?is_active=eq.true&slug=not.in.(" + [...listed].join(",") + ")", { method: "PATCH", headers: h, body: JSON.stringify({ is_new: false }) });
const colourPhotos = JSON.parse(readFileSync(join(ROOT, "scripts/data/colour-photos.json"), "utf8"));
const others = await get(
  "products?select=slug,name,price_pkr,compare_at_pkr,is_new,created_at,variants(colour_name,colour_hex,stock),product_images(url,sort),product_categories(categories(slug))&is_active=eq.true&order=created_at" +
    "&slug=not.in.(" + [...listed].join(",") + ")",
);
for (const p of others) {
  category[p.slug] = SITE_CAT[p.product_categories[0].categories.slug];
  const all = p.product_images.sort((a, b) => a.sort - b.sort).map((i) => i.url);
  const num = (u) => parseInt(u.match(/\/(\d+)\.webp$/)[1]);
  // At most 6 photos: the lead photo, then each colour's own photo (in colour order), then the next photos in order.
  const MAX = 6;
  const chosen = [1];
  for (const v of p.variants) {
    const n = colourPhotos[p.slug]?.[v.colour_name.toLowerCase()];
    if (n && !chosen.includes(n) && chosen.length < MAX && n <= all.length) chosen.push(n);
  }
  for (let n = 2; n <= all.length && chosen.length < MAX; n++) if (!chosen.includes(n)) chosen.push(n);
  const keep = [1, ...chosen.filter((n) => n !== 1).sort((a, b) => a - b)];
  const images = keep.map((n) => all.find((u) => num(u) === n));
  const colours =
    p.variants.length === 1 && p.variants[0].colour_name === "Standard"
      ? []
      : p.variants.map((v) => {
          const n = colourPhotos[p.slug]?.[v.colour_name.toLowerCase()];
          return { name: v.colour_name, hex: v.colour_hex ?? "#BDBDBD", images: [], ...(n && keep.includes(n) ? { cover: `/products/${p.slug}/${n}.webp` } : {}) };
        });
  const soldOut = p.variants.reduce((s, v) => s + v.stock, 0) === 0;
  const off = p.compare_at_pkr && p.compare_at_pkr > p.price_pkr ? Math.round((1 - p.price_pkr / p.compare_at_pkr) * 100) : 0;
  out.push({
    slug: p.slug,
    name: p.name,
    price: rs(p.price_pkr),
    compareAt: off ? rs(p.compare_at_pkr) : null,
    tags: soldOut ? ["Sold out"] : p.is_new ? ["New"] : off ? [`-${off}%`] : [],
    soldOut,
    images,
    colours,
    iconTone: "dark",
  });
}

const rows = { newArrivals: NEW_ROW, premium: [], crystal: [], totes: [], crossBody: [] };
for (const p of out) if (!NEW_ROW.includes(p.slug)) rows[ROW[category[p.slug]]].push(p.slug);

const ts = `/**
 * The storefront's bags. Generated by scripts/gen-catalogue-data.mjs from listings/products.json
 * (the clutches) and the Supabase catalogue (the other bags), so the site shows exactly what is
 * there. Components never import this file directly: src/data/catalogue.ts serves it and
 * src/lib/products.ts reads that, so it can be swapped for live Supabase reads later (Phase 5).
 */

export type ProductColour = {
  name: string;
  hex: string;
  /** A CSS background for multicolour, iridescent and two-tone swatches. Used instead of hex when set. */
  swatch?: string;
  /** Photos of this colour. Empty means it uses the product's own photos. */
  images: string[];
  /** The photo to show when this colour is picked. Missing = the photo stays as it is. */
  cover?: string;
};

export type SampleProduct = {
  slug: string;
  name: string;
  /** Display string, e.g. "Rs.23,500" or the "[PRICE]" placeholder. */
  price: string;
  compareAt: string | null;
  /** Chips on the photo: "New", "Sold out" or a discount like "-22%". */
  tags: string[];
  soldOut: boolean;
  /** All photos, the group photo (all colours) first. */
  images: string[];
  colours: ProductColour[];
  /** Colour of the heart and plus on the photo, so they stay visible. */
  iconTone: "light" | "dark";
  description?: string;
  /** Bullet lines for the product page's Details tab. */
  details?: string[];
  /** "crystal" or "metal" for clutches, from the listings file. */
  type?: string | null;
};

export const sampleProducts: SampleProduct[] = ${JSON.stringify(out, null, 2)};

/** Which category each bag is in. Home rows hide the New Arrivals bags, so this is kept apart from them. */
export const categoryBySlug: Record<string, "fancy-clutches" | "cross-body" | "premium-bags" | "totes"> = ${JSON.stringify(category, null, 2)};

/** Home page rows. A bag appears in one row only, so New Arrivals bags are not repeated in their category row. */
export const rows = ${JSON.stringify(rows, null, 2)} as const;
`;
writeFileSync(join(ROOT, "src/data/products.ts"), ts);
console.log(out.length, "bags;", Object.entries(rows).map(([k, v]) => k + ":" + v.length).join(" "));
