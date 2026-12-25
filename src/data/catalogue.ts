/**
 * The storefront catalogue (until Phase 5 reads Supabase live): the bags in src/data/products.ts,
 * which is generated from the Supabase catalogue. The earlier placeholder bags and the seed list
 * (src/data/products.seed.json) are no longer used here.
 */
import { categoryBySlug, rows, sampleProducts, type SampleProduct } from "./products";

export type CategorySlug = "fancy-clutches" | "cross-body" | "premium-bags" | "totes";

export type Product = SampleProduct & {
  category: CategorySlug;
  /** Sub-filter inside a category, e.g. "Crystal" / "Metal" for Fancy Clutches. */
  type: string | null;
  isNew: boolean;
  /** Bullet lines for the product page's Details tab. */
  details?: string[];
};

/** Fancy Clutches are crystal or metal: the listing says which, and bags without one go by their name. */
const typeOf = (p: SampleProduct) => (p.type ? p.type.charAt(0).toUpperCase() + p.type.slice(1) : /metal/i.test(p.name) ? "Metal" : "Crystal");

const categoryOf = (slug: string): CategorySlug => categoryBySlug[slug] ?? "premium-bags";

function toProduct(p: SampleProduct): Product {
  const category = categoryOf(p.slug);
  return {
    ...p,
    category,
    type: category === "fancy-clutches" ? typeOf(p) : null,
    isNew: (rows.newArrivals as readonly string[]).includes(p.slug),
  };
}

/** Every bag once, in "Featured" order. */
export const catalogue: Product[] = sampleProducts.map(toProduct);
export { rows };
