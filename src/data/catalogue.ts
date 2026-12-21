/**
 * The temporary static catalogue (until Phase 5 reads Supabase):
 * - the 27 Fancy Clutches, 1 cross-body bag and 1 tote from taj-build-spec/data/products.seed.json
 *   (the list the category design shows), and
 * - the 29 home-page bags from src/data/products.ts.
 * Where both have the same bag, the home version is kept (it has the photo and the "New" tag)
 * in the seed's place, so each bag appears once.
 */
import seed from "./products.seed.json";
import { rows, sampleProducts, type SampleProduct } from "./products";

export type CategorySlug = "fancy-clutches" | "cross-body" | "premium-bags" | "totes";

export type Product = SampleProduct & {
  category: CategorySlug;
  /** Sub-filter inside a category, e.g. "Crystal" / "Metal" for Fancy Clutches. */
  type: string | null;
  isNew: boolean;
  /** Bullet lines for the product page's Details tab. */
  details?: string[];
};

type SeedProduct = (typeof seed.products)[number];

const seedCategory: Record<string, CategorySlug> = {
  "Fancy Clutches": "fancy-clutches",
  "Cross-body Bags": "cross-body",
  Totes: "totes",
};

/** "Stack Cash Clutch" -> "Stack cash clutch": product names are sentence case (SPEC.md 3). */
const sentence = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const rs = (n: number) => `Rs.${n.toLocaleString("en-US")}`;

/** Fancy Clutches are crystal or metal; the seed has no type field, so it comes from the name. */
const METAL_WITHOUT_THE_WORD = ["Stack Cash Clutch"]; // metal clutches whose names don't say so (as in the design)
const typeFromName = (name: string) =>
  /metal/i.test(name) || METAL_WITHOUT_THE_WORD.includes(name) ? "Metal" : "Crystal";

function fromSeed(p: SeedProduct): Product {
  const category = seedCategory[p.categories[0]] ?? "fancy-clutches";
  const off = p.compare_at_pkr && p.compare_at_pkr > p.price_pkr ? Math.round((1 - p.price_pkr / p.compare_at_pkr) * 100) : 0;
  return {
    slug: p.slug,
    name: sentence(p.name),
    price: p.price_pkr > 0 ? rs(p.price_pkr) : "[PRICE]",
    compareAt: p.compare_at_pkr ? rs(p.compare_at_pkr) : null,
    tags: p.sold_out ? ["Sold out"] : off ? [`-${off}%`] : [],
    soldOut: p.sold_out,
    images: p.images,
    colours: p.colours.map((c) => ({ name: cap(c.name), hex: c.hex, images: [] })),
    iconTone: "dark",
    category,
    type: category === "fancy-clutches" ? typeFromName(p.name) : null,
    isNew: p.is_new,
  };
}

/** Which category each home bag belongs to, from the row it sits in. */
const homeCategory = (slug: string): CategorySlug => {
  if ((rows.crystal as readonly string[]).includes(slug)) return "fancy-clutches";
  if ((rows.totes as readonly string[]).includes(slug)) return "totes";
  if ((rows.crossBody as readonly string[]).includes(slug)) return "cross-body";
  if (/clutch/.test(slug)) return "fancy-clutches";
  return "premium-bags";
};

const details: Record<string, string[]> = {
  "butterfly-floral-top-handle-bag": [
    "Structured top-handle bag with a butterfly and wildflower print",
    "Gold-tone charm chain and a magnetic flap",
  ],
};

function fromHome(p: SampleProduct): Product {
  const category = homeCategory(p.slug);
  return {
    ...p,
    category,
    type: category === "fancy-clutches" ? typeFromName(p.name) : null,
    isNew: (rows.newArrivals as readonly string[]).includes(p.slug),
    details: details[p.slug],
  };
}

/** Seed slug -> home slug, for bags that are in both lists. */
const sameBag: Record<string, string> = {
  "crystal-teddy-clutch": "crystal-teddy-clutch",
  "watermelon-crystal-clutch-large": "watermelon-crystal-clutch",
  "crystal-swan-clutch": "crystal-swan-clutch",
  "crystal-bear-clutch": "crystal-bear-clutch",
  "cat-crystal-clutch": "crystal-cat-clutch",
  "star-crystal-clutch": "crystal-star-clutch",
  "crystal-butterfly-wing-clutch": "crystal-butterfly-wing-clutch",
  "brown-leather-satchel": "brown-leather-satchel-tote",
};

const home = sampleProducts.map(fromHome);
const bySlug = new Map(home.map((p) => [p.slug, p]));
const used = new Set<string>();

const fromSeedList = seed.products.map((s) => {
  const twin = bySlug.get(sameBag[s.slug] ?? s.slug);
  if (twin) {
    used.add(twin.slug);
    return twin;
  }
  return fromSeed(s);
});

/** Every bag once. Order = "Featured" order: the seed's order first, then the other home bags. */
export const catalogue: Product[] = [...fromSeedList, ...home.filter((p) => !used.has(p.slug))];
export { rows };
