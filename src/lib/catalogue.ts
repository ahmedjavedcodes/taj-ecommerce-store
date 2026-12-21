import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";

export const CATALOGUE_TAG = "catalogue";

export type Colour = { variantId: string; name: string; hex: string | null; stock: number };
export type Category = { id: string; slug: string; name: string; sort: number };
export type Bag = {
  id: string;
  slug: string;
  name: string;
  price: number;
  compareAt: number | null;
  description: string | null;
  dimensions: string | null;
  material: string | null;
  isNew: boolean;
  isLimited: boolean;
  colours: Colour[];
  images: { url: string; alt: string }[];
  categories: { slug: string; name: string; sort: number }[];
  inStock: boolean;
};
export type Catalogue = { categories: Category[]; bags: Bag[] };

type Row = {
  id: string;
  slug: string;
  name: string;
  price_pkr: number;
  compare_at_pkr: number | null;
  description: string | null;
  dimensions: string | null;
  material_notes: string | null;
  is_new: boolean;
  is_limited: boolean;
  variants: { id: string; colour_name: string; colour_hex: string | null; stock: number }[];
  product_images: { url: string; alt: string | null; sort: number }[];
  product_categories: { sort: number; categories: { slug: string; name_en: string; sort: number } | null }[];
};

/** The whole catalogue in one cached read. 82 bags is small; every page derives from this. */
export async function getCatalogue(): Promise<Catalogue> {
  "use cache";
  cacheTag(CATALOGUE_TAG);
  cacheLife("hours");

  const supabase = createPublicClient();
  const [cats, prods] = await Promise.all([
    supabase.from("categories").select("id,slug,name_en,sort").order("sort"),
    supabase
      .from("products")
      .select(
        "id,slug,name,price_pkr,compare_at_pkr,description,dimensions,material_notes,is_new,is_limited," +
          "variants(id,colour_name,colour_hex,stock),product_images(url,alt,sort),product_categories(sort,categories(slug,name_en,sort))",
      )
      .eq("is_active", true),
  ]);
  if (cats.error) throw new Error(`Categories: ${cats.error.message}`);
  if (prods.error) throw new Error(`Products: ${prods.error.message}`);

  const categories = (cats.data ?? []).map((c) => ({ id: c.id, slug: c.slug, name: c.name_en, sort: c.sort }));
  const bags = ((prods.data ?? []) as unknown as Row[]).map((p): Bag => {
    const pcs = p.product_categories
      .filter((pc) => pc.categories)
      .map((pc) => ({ slug: pc.categories!.slug, name: pc.categories!.name_en, sort: pc.sort, catSort: pc.categories!.sort }))
      .sort((a, b) => a.catSort - b.catSort);
    const colours = p.variants.map((v) => ({ variantId: v.id, name: v.colour_name, hex: v.colour_hex, stock: v.stock }));
    return {
      id: p.id,
      slug: p.slug,
      name: p.name,
      price: p.price_pkr,
      compareAt: p.compare_at_pkr && p.compare_at_pkr > p.price_pkr ? p.compare_at_pkr : null,
      description: p.description,
      dimensions: p.dimensions,
      material: p.material_notes,
      isNew: p.is_new,
      isLimited: p.is_limited,
      colours,
      images: [...p.product_images].sort((a, b) => a.sort - b.sort).map((i) => ({ url: i.url, alt: i.alt ?? p.name })),
      categories: pcs.map(({ slug, name, sort }) => ({ slug, name, sort })),
      inStock: colours.some((c) => c.stock > 0),
    };
  });
  return { categories, bags };
}

/** Bags in a category, in the category's own order. Sold-out bags go last. */
export function bagsIn(cat: Catalogue, categorySlug?: string): Bag[] {
  const list: Bag[] = categorySlug
    ? cat.bags
        .filter((b) => b.categories.some((c) => c.slug === categorySlug))
        .sort(
          (a, b) =>
            a.categories.find((c) => c.slug === categorySlug)!.sort - b.categories.find((c) => c.slug === categorySlug)!.sort,
        )
    : cat.categories.flatMap((c) => bagsIn(cat, c.slug)).filter((b, i, all) => all.findIndex((x) => x.id === b.id) === i);
  return [...list.filter((b) => b.inStock), ...list.filter((b) => !b.inStock)];
}
