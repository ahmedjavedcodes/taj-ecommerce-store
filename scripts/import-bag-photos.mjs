// Sets the photo slides and colours of the bags in scripts/data/bag-photos.json (the cross-body bags).
//
//   node scripts/import-bag-photos.mjs     -> updates Supabase and writes public/products/<slug>/*.webp
//   node scripts/gen-catalogue-data.mjs    -> then rewrites src/data/products.ts
//
// Slides, in the owner's order: display photo, woman wearing, detail, the colour slide (the supplier photo
// with its box, of the colour in the display photo), size. Tapping a colour shows that colour's photo in the
// colour slide. Colours: a colour that already exists keeps its stock, a new one gets the placeholder stock
// of 1 (stock is not confirmed), colours not in the file are removed.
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

const plan = JSON.parse(readFileSync(join(ROOT, "scripts/data/bag-photos.json"), "utf8"));
const bags = Object.entries(plan).filter(([k]) => !k.startsWith("_"));
const source = (slug, ref) =>
  typeof ref === "number" ? join(ROOT, "photos-incoming/supplier", slug, `${ref}.jpg`) : join(ROOT, "listings/images/bags", `${slug}-${ref.slice(4)}.jpg`);

let hasSwatch = true;
try {
  await call("GET", "variants?select=swatch&limit=1");
} catch (e) {
  if (!/swatch/.test(e.text ?? "")) throw e;
  hasSwatch = false;
}

// Check every photo exists before changing anything.
for (const [slug, b] of bags) {
  if (!b.colours.length) throw new Error(`${slug}: no colours`);
  for (const ref of [...b.slides.filter((s) => s !== "colour"), ...b.colours.map((c) => c.photo)])
    if (!existsSync(source(slug, ref))) throw new Error(`${slug}: missing photo ${source(slug, ref)}`);
}

const manifest = {};
for (const [slug, b] of bags) {
  const [row] = await call("GET", `products?select=id,name&slug=eq.${slug}`);
  if (!row) throw new Error(`${slug}: not in the database`);

  // Photos: written once each, named by a hash of their content so a changed photo is a new URL.
  const dir = join(ROOT, "public/products", slug);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const done = new Map();
  let n = 0;
  async function write(ref) {
    if (done.has(ref)) return done.get(ref);
    const buf = await sharp(source(slug, ref)).rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).webp({ quality: 85 }).toBuffer();
    const name = `${++n}-${createHash("sha1").update(buf).digest("hex").slice(0, 8)}.webp`;
    writeFileSync(join(dir, name), buf);
    const url = `/products/${slug}/${name}`;
    done.set(ref, url);
    return url;
  }
  const colourSlot = b.slides.indexOf("colour");
  const images = [];
  for (const s of b.slides) images.push(await write(s === "colour" ? b.colours[0].photo : s));
  const colours = [];
  for (const c of b.colours) colours.push({ name: c.name, hex: c.hex, ...(c.swatch ? { swatch: c.swatch } : {}), cover: await write(c.photo) });
  manifest[slug] = { images, colourSlot, colours };

  const alts = { display: row.name, wearing: `${row.name}, worn`, detail: `${row.name}, close-up` };
  const rows = [...done.entries()].map(([ref, url], i) => {
    const colour = b.colours.find((c) => c.photo === ref);
    const alt = colour ? `${row.name} in ${colour.name.toLowerCase()}` : typeof ref === "string" ? (alts[ref.slice(4)] ?? row.name) : `${row.name}, size`;
    return { product_id: row.id, url, alt, sort: i };
  });
  await call("DELETE", `product_images?product_id=eq.${row.id}`);
  await call("POST", "product_images", rows);

  // Colours
  const have = await call("GET", `variants?select=id,colour_name&product_id=eq.${row.id}`);
  const byName = new Map(have.map((v) => [v.colour_name.toLowerCase(), v]));
  const keep = new Set();
  for (const c of b.colours) {
    const f = { colour_name: c.name, colour_hex: c.hex, ...(hasSwatch ? { swatch: c.swatch ?? null } : {}) };
    const v = byName.get(c.name.toLowerCase());
    if (v) {
      await call("PATCH", `variants?id=eq.${v.id}`, f);
      keep.add(v.id);
    } else keep.add((await call("POST", "variants", { product_id: row.id, stock: 1, ...f }))[0].id);
  }
  for (const v of have.filter((x) => !keep.has(x.id))) {
    try {
      await call("DELETE", `variants?id=eq.${v.id}`);
    } catch {
      console.log(`  could not remove colour "${v.colour_name}" (an order uses it): set its stock to 0 instead`);
      await call("PATCH", `variants?id=eq.${v.id}`, { stock: 0 });
    }
  }
  console.log(`${slug.padEnd(34)} ${images.length} slides, ${colours.length} colours`);
}
writeFileSync(join(ROOT, "scripts/data/bag-images.json"), JSON.stringify(manifest, null, 1));
console.log("done");
