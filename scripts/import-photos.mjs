// Imports product photos into the store.
//
// 1. Put raw photos in photos-incoming/ (any of jpg, png, webp, heic-converted, screenshots).
// 2. Describe them in photos-incoming/map.json:
//    [
//      { "file": "Gucci Dynosis.jpg", "slug": "horseshoe-clasp-shoulder-bag", "alt": "Cream shoulder bag with horseshoe clasp",
//        "crop": { "left": 0, "top": 120, "width": 900, "height": 900 } }   // crop is optional, in source pixels
//    ]
//    Several entries may share a slug; their order is the photo order (first = main photo).
// 3. Run: node scripts/import-photos.mjs            -> writes public/products/<slug>/<n>.webp and prints SQL
//         node scripts/import-photos.mjs --apply    -> also replaces the bags' product_images rows in Supabase
//
// Output: WebP, longest side 1600 px, quality 80 (about 100-200 KB), metadata stripped.
import { mkdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const IN = "photos-incoming";
const OUT = "public/products";
const apply = process.argv.includes("--apply");

const map = JSON.parse(readFileSync(join(IN, "map.json"), "utf8"));
const bySlug = new Map();
for (const m of map) {
  if (!m.file || !m.slug) throw new Error(`Each entry needs file and slug: ${JSON.stringify(m)}`);
  if (!/^[a-z0-9-]+$/.test(m.slug)) throw new Error(`Bad slug: ${m.slug}`);
  bySlug.set(m.slug, [...(bySlug.get(m.slug) ?? []), m]);
}

const rows = [];
for (const [slug, entries] of bySlug) {
  const dir = join(OUT, slug);
  rmSync(dir, { recursive: true, force: true }); // re-running replaces a bag's photos cleanly
  mkdirSync(dir, { recursive: true });
  for (const [i, m] of entries.entries()) {
    let img = sharp(join(IN, m.file)).rotate(); // respect phone orientation
    if (m.crop) img = img.extract(m.crop);
    const file = join(dir, `${i + 1}.webp`);
    await img.resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toFile(file);
    rows.push({ slug, url: `/products/${slug}/${i + 1}.webp`, alt: m.alt ?? null, sort: i });
    console.log(`${file}  ${Math.round(statSync(file).size / 1024)} KB`);
  }
}

const q = (v) => (v == null ? "null" : `'${String(v).replace(/'/g, "''")}'`);
const slugs = [...bySlug.keys()];
console.log("\n-- SQL to link the photos (or run with --apply):");
console.log(`delete from product_images where product_id in (select id from products where slug in (${slugs.map(q).join(", ")}));`);
for (const r of rows)
  console.log(
    `insert into product_images (product_id, url, alt, sort) values ((select id from products where slug = ${q(r.slug)}), ${q(r.url)}, ${q(r.alt)}, ${r.sort});`,
  );

if (apply) {
  const env = Object.fromEntries(
    readFileSync(".env", "utf8")
      .split("\n")
      .filter((l) => l.includes("="))
      .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim().replace(/^"|"$/g, "")]),
  );
  const url = env.NEXT_PUBLIC_SUPABASE_URL, key = env.SUPABASE_SERVICE_ROLE_KEY;
  const h = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
  const res = await fetch(`${url}/rest/v1/products?select=id,slug&slug=in.(${slugs.join(",")})`, { headers: h });
  const ids = Object.fromEntries((await res.json()).map((p) => [p.slug, p.id]));
  const missing = slugs.filter((s) => !ids[s]);
  if (missing.length) throw new Error(`No product with slug: ${missing.join(", ")}`);
  const del = await fetch(`${url}/rest/v1/product_images?product_id=in.(${Object.values(ids).join(",")})`, { method: "DELETE", headers: h });
  if (!del.ok) throw new Error(`Delete failed: ${await del.text()}`);
  const ins = await fetch(`${url}/rest/v1/product_images`, {
    method: "POST",
    headers: h,
    body: JSON.stringify(rows.map((r) => ({ product_id: ids[r.slug], url: r.url, alt: r.alt, sort: r.sort }))),
  });
  if (!ins.ok) throw new Error(`Insert failed: ${await ins.text()}`);
  console.log(`\nLinked ${rows.length} photos to ${slugs.length} bags in Supabase.`);
}
