import { catalogue, rows, type CategorySlug, type Product } from "@/data/catalogue";

export type { CategorySlug, Product } from "@/data/catalogue";
export type { ProductColour } from "@/data/products";

/** One photo in the quick view gallery. `src` is null for a photo that is still to be shot. */
export type GalleryItem = { src: string | null; label: string };

/** Products for a home page row. Reads the sample data now; swap for Supabase later. */
export function getRow(row: keyof typeof rows): Product[] {
  return rows[row].map((slug) => {
    const p = catalogue.find((x) => x.slug === slug);
    if (!p) throw new Error(`Home row "${row}" names a product that does not exist: ${slug}`);
    return p;
  });
}

const TO_SHOOT = ["Side view", "Inside", "Detail"];

/**
 * The quick view photos for a product in one colour: the real first photo,
 * then empty slots for the side, inside and detail shots still to be taken.
 * A colour with its own photos shows those instead of the product's.
 */
export function galleryFor(p: Product, colourIndex: number): GalleryItem[] {
  const own = p.colours[colourIndex]?.images;
  const photos = own && own.length ? own : p.images;
  const first: GalleryItem = { src: photos[0] ?? null, label: p.name };
  const rest = photos.slice(1).map((src, i) => ({ src, label: TO_SHOOT[i] ?? `Photo ${i + 2}` }));
  const slots = TO_SHOOT.slice(rest.length).map((label) => ({ src: null, label }));
  return [first, ...rest, ...slots];
}

export const isDiscountTag = (tag: string) => tag.startsWith("-");

/** The price as a number; 0 while it is still the [PRICE] placeholder. */
export const priceNumber = (s: string) => Number(s.replace(/[^\d]/g, "")) || 0;

/**
 * The bag line for a product in one colour, or null when it can't be added:
 * sold out, or no price yet (SPEC.md section 9: a [PRICE] bag cannot be added to the bag).
 */
export function lineFor(p: Product, colourIndex = 0) {
  const price = priceNumber(p.price);
  if (p.soldOut || price <= 0) return null;
  const col = p.colours[colourIndex];
  const photos = col?.images.length ? col.images : col?.cover ? [col.cover] : p.images;
  return {
    // Sample products have no catalogue variant yet; the "sample:" id lets checkout refuse them.
    variantId: `sample:${p.slug}:${col?.name ?? "one"}`,
    slug: p.slug,
    name: p.name,
    colour: col?.name ?? "",
    hex: col?.hex ?? null,
    price,
    max: 10,
    image: photos[0] ?? null,
  };
}

/** Every home product, for suggestions in the bag drawer and the favourites page. */
export function allProducts(): Product[] {
  return catalogue;
}

export function getProduct(slug: string): Product | undefined {
  return catalogue.find((p) => p.slug === slug);
}

/** A collection page's bags, in Featured order. */
export function productsIn(collection: CollectionSlug): Product[] {
  if (collection === "all") return catalogue;
  if (collection === "new-arrivals") return getRow("newArrivals");
  return catalogue.filter((p) => p.category === collection);
}

export type CollectionSlug = CategorySlug | "new-arrivals" | "all";

/** Title and one-line intro for each collection page (SPEC.md 6.5). */
export const collections: Record<CollectionSlug, { title: string; intro: string }> = {
  "fancy-clutches": { title: "Fancy Clutches", intro: "Crystal and metal clutches for weddings, dholkis and every evening that matters." },
  "cross-body": { title: "Cross-body", intro: "Hands-free bags for busy days and long evenings." },
  "premium-bags": { title: "Premium Bags", intro: "Top-handle and shoulder bags made to be noticed." },
  totes: { title: "Totes", intro: "Roomy everyday bags that carry it all." },
  "new-arrivals": { title: "New Arrivals", intro: "The newest bags in the collection." },
  all: { title: "All Bags", intro: "Every bag in the collection." },
};

/** "You may also like" under the product page: other bags from the same category, in Featured order. */
export function relatedTo(p: Product, n = 8): Product[] {
  return catalogue.filter((x) => x.slug !== p.slug && x.category === p.category).slice(0, n);
}

/** "Pair it with": two other bags from the same category, ones that can be added first. */
export function pairFor(p: Product, n = 2): Product[] {
  const same = catalogue.filter((x) => x.slug !== p.slug && x.category === p.category);
  const ok = same.filter((x) => lineFor(x));
  return [...ok, ...same.filter((x) => !lineFor(x))].slice(0, n);
}
