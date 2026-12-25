// Loads listings/products.json into the store (see listings/FORMAT.md). Safe to run again: it upserts by slug.
//
//   node scripts/import-listings.mjs            -> updates Supabase and writes public/products/<slug>/<n>.webp
//   node scripts/gen-catalogue-data.mjs         -> then rewrites src/data/products.ts from the database + listings
//
// For each product it:
//  - finds it by slug (or by an older slug listed in RENAMES, which it renames) and sets name, price, description, flags
//  - sets its category
//  - replaces its colours with the JSON's (a colour that already exists keeps its stock; new ones get the
//    placeholder stock of 1, because stock is not confirmed. Nothing is marked sold out for blank stock)
//  - replaces its photos with the JSON's, in order, as WebP (longest side 1600 px)
// `swatch` is saved when the variants table has that column (supabase/migrations/0007_variant_swatch.sql).
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const env = Object.fromEntries(
  readFileSync(join(ROOT, ".env"), "utf8")
    .split("\n")
    .filter((l) => l.includes("=") && !l.startsWith("#"))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim().replace(/^"|"$/g, "")]),
);
const base = `${env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/`;
const h = { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`, "Content-Type": "application/json", Prefer: "return=representation" };
async function call(method, path, body) {
  const r = await fetch(base + path, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  if (!r.ok) throw Object.assign(new Error(`${method} ${path}: ${text}`), { status: r.status, text });
  return text ? JSON.parse(text) : null;
}

// Slugs used before the listings file existed -> the slug in the file.
const RENAMES = {
  "bow-crystal-clutch": "crystal-bow-clutch",
  "teddy-bear-crystal-clutch": "crystal-bear-clutch",
  "swan-crystal-clutch": "crystal-swan-clutch",
  "bird-crystal-clutch": "crystal-bird-clutch",
  "horse-crystal-clutch": "crystal-horse-clutch",
  "cupcake-crystal-clutch": "flower-basket-clutch",
  "pineapple-crystal-clutch": "crystal-pineapple-clutch",
  "globe-crystal-clutch": "crystal-globe-clutch",
  "butterfly-crystal-clutch": "crystal-butterfly-clutch",
};
const OLD_OF = Object.fromEntries(Object.entries(RENAMES).map(([o, n]) => [n, o]));
const CATEGORY = { "cross-body": "cross-body-bags" }; // listing slug -> database slug

const file = JSON.parse(readFileSync(join(ROOT, "listings/products.json"), "utf8"));
const cats = Object.fromEntries((await call("GET", "categories?select=id,slug")).map((c) => [c.slug, c.id]));
let hasSwatch = true;
try {
  await call("GET", "variants?select=swatch&limit=1");
} catch (e) {
  if (!/swatch/.test(e.text ?? "")) throw e;
  hasSwatch = false;
  console.log("NOTE: variants.swatch does not exist yet, so swatch gradients are not saved. Run supabase/migrations/0007_variant_swatch.sql, then this script again.");
}

// Photos for a bag. Colour photos in listings/ are small crops, so where scripts/data/sharp-photos.json names the
// full-size supplier originals for a colour, those are used instead (the group photo still comes from listings/).
const SHARP = JSON.parse(readFileSync(join(ROOT, "scripts/data/sharp-photos.json"), "utf8"));
function photosFor(j) {
  const o = SHARP[j.slug];
  if (!o) return j.images.map((im) => ({ src: join(ROOT, "listings", im.file), colour: im.colour, alt: im.alt }));
  const list = j.images.filter((im) => !im.colour).map((im) => ({ src: join(ROOT, "listings", im.file), colour: null, alt: im.alt }));
  for (const c of j.colours)
    for (const n of o.colours[c.name] ?? [])
      list.push({ src: join(ROOT, "photos-incoming/supplier", o.from, `${n}.jpg`), colour: c.name, alt: `${j.name} in ${c.name.toLowerCase()}` });
  return list;
}
// Check every photo exists before changing anything.
for (const j of file.products)
  for (const im of photosFor(j)) if (!existsSync(im.src)) throw new Error(`${j.slug}: missing photo ${im.src}`);
const manifest = {};

for (const j of file.products) {
  // 1. the product row (renaming an older slug if that is what is there)
  let [row] = await call("GET", `products?select=id,slug&slug=eq.${j.slug}`);
  if (!row && OLD_OF[j.slug]) {
    [row] = await call("GET", `products?select=id,slug&slug=eq.${OLD_OF[j.slug]}`);
    if (row) console.log(`${OLD_OF[j.slug]} -> ${j.slug}`);
  }
  const fields = {
    slug: j.slug,
    name: j.name,
    price_pkr: j.price_pkr ?? 0, // null = not confirmed, shown as [PRICE]
    compare_at_pkr: j.compare_at_pkr ?? null,
    description: j.description ?? null,
    dimensions: j.dimensions ?? null,
    is_new: !!j.is_new,
    is_active: j.is_active !== false,
  };
  if (row) await call("PATCH", `products?id=eq.${row.id}`, fields);
  else [row] = await call("POST", "products", fields);

  // 2. category
  const catId = cats[CATEGORY[j.category] ?? j.category];
  if (!catId) throw new Error(`${j.slug}: no category ${j.category}`);
  await call("DELETE", `product_categories?product_id=eq.${row.id}`);
  await call("POST", "product_categories", { product_id: row.id, category_id: catId });

  // 3. colours: keep the stock of a colour that already exists, drop colours not in the file
  const have = await call("GET", `variants?select=id,colour_name&product_id=eq.${row.id}`);
  const byName = new Map(have.map((v) => [v.colour_name.toLowerCase(), v]));
  const keep = new Set();
  for (const c of j.colours) {
    const f = { colour_hex: c.hex ?? null, sku: c.sku ?? null, ...(hasSwatch ? { swatch: c.swatch ?? null } : {}) };
    const v = byName.get(c.name.toLowerCase());
    if (v) {
      await call("PATCH", `variants?id=eq.${v.id}`, { colour_name: c.name, ...f });
      keep.add(v.id);
    } else {
      const [made] = await call("POST", "variants", { product_id: row.id, colour_name: c.name, stock: c.stock ?? 1, ...f });
      keep.add(made.id);
    }
  }
  for (const v of have.filter((x) => !keep.has(x.id))) {
    try {
      await call("DELETE", `variants?id=eq.${v.id}`);
    } catch {
      console.log(`  could not remove colour "${v.colour_name}" (an order uses it): set its stock to 0 instead`);
      await call("PATCH", `variants?id=eq.${v.id}`, { stock: 0 });
    }
  }

  // 4. photos, in the file's order (the group photo first)
  for (const old of [j.slug, OLD_OF[j.slug]].filter(Boolean)) rmSync(join(ROOT, "public/products", old), { recursive: true, force: true });
  const dir = join(ROOT, "public/products", j.slug);
  mkdirSync(dir, { recursive: true });
  const imgs = [];
  manifest[j.slug] = [];
  for (const [i, im] of photosFor(j).entries()) {
    // The file name carries a hash of its content, so a changed photo is a new URL and no cache serves the old one.
    const buf = await sharp(im.src).rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).webp({ quality: 85 }).toBuffer();
    const name = `${i + 1}-${createHash("sha1").update(buf).digest("hex").slice(0, 8)}.webp`;
    writeFileSync(join(dir, name), buf);
    const url = `/products/${j.slug}/${name}`;
    imgs.push({ product_id: row.id, url, alt: im.alt ?? j.name, sort: i });
    manifest[j.slug].push({ url, colour: im.colour });
  }
  await call("DELETE", `product_images?product_id=eq.${row.id}`);
  await call("POST", "product_images", imgs);
  console.log(`${j.slug.padEnd(30)} ${j.colours.length} colours, ${imgs.length} photos`);
}
writeFileSync(join(ROOT, "scripts/data/listing-images.json"), JSON.stringify(manifest, null, 1));
console.log("done");
