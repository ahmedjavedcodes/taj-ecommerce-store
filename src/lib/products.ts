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
 * The slides as they show with a colour picked (null = none yet): the picked colour's own photo becomes the
 * first slide, shown in full (owner's request, 25 Dec), and the rest follow in order. On a bag with a colour
 * slide (`colourSlot`, the cross-body bags and totes), that slide is the one replaced.
 */
export function slidesFor(p: Product, colour: number | null): string[] {
  const cover = colour === null || p.colours.length < 2 ? undefined : p.colours[colour]?.cover;
  if (!cover) return p.images;
  return [cover, ...p.images.filter((src, i) => src !== cover && i !== p.colourSlot)];
}

/** Every photo to keep loaded so a colour tap is instant: the slides, then colour photos that are not slides. */
export function photoStack(p: Product): string[] {
  const extra = p.colours.map((c) => c.cover).filter((c): c is string => !!c && !p.images.includes(c));
  return [...p.images, ...new Set(extra)];
}

/**
 * The photos for the quick view and the product page: the bag's slides for the picked colour, then empty
 * slots for any side, inside and detail shots still to be taken (so there are always four).
 */
export function galleryFor(p: Product, colour: number | null = null): GalleryItem[] {
  const photos = slidesFor(p, colour);
  const first: GalleryItem = { src: photos[0] ?? null, label: p.name };
  const rest = photos.slice(1).map((src, i) => ({ src, label: TO_SHOOT[i] ?? `Photo ${i + 2}` }));
  const slots = TO_SHOOT.slice(rest.length).map((label) => ({ src: null, label }));
  return [first, ...rest, ...slots];
}

/** The slide that shows a colour's own photo: the first, or -1 when it has none (the photo then stays as it is). */
export function coverIndex(p: Product, colourIndex: number): number {
  return p.colours.length > 1 && p.colours[colourIndex]?.cover ? 0 : -1;
}

/** A bag with more than one colour must have a colour picked before it can be added (owner's rule). */
export const needsColour = (p: Product) => p.colours.length > 1;

export const isDiscountTag = (tag: string) => tag.startsWith("-");

/** The price as a number; 0 while it is still the [PRICE] placeholder. */
export const priceNumber = (s: string) => Number(s.replace(/[^\d]/g, "")) || 0;

/** True when the bag can be bought at all: not sold out and the price is set. */
export const sellable = (p: Product) => !p.soldOut && priceNumber(p.price) > 0;

/**
 * The bag line for a product in one colour, or null when it can't be added: sold out, no price yet
 * (SPEC.md section 9: a [PRICE] bag cannot be added to the bag), or a multi-colour bag with no colour
 * picked (`colourIndex` null). The line always carries the chosen colour.
 */
export function lineFor(p: Product, colourIndex: number | null = 0) {
  if (!sellable(p)) return null;
  if (colourIndex === null && needsColour(p)) return null;
  const col = colourIndex === null ? undefined : p.colours[colourIndex];
  return {
    // Sample products have no catalogue variant yet; the "sample:" id lets checkout refuse them.
    variantId: `sample:${p.slug}:${col?.name ?? "one"}`,
    slug: p.slug,
    name: p.name,
    colour: col?.name ?? "",
    hex: col?.hex ?? null,
    price: priceNumber(p.price),
    max: 10,
    image: col?.cover ?? p.images[0] ?? null,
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
