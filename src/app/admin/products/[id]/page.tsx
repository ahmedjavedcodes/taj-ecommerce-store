import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import ProductForm, { type ProductFormValues } from "../ProductForm";

export default async function EditProduct({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  const { saved, error } = await searchParams;

  const [{ data: categories }, { data: p }, { data: priv }] = await Promise.all([
    supabase.from("categories").select("id,name_en").order("sort"),
    supabase
      .from("products")
      .select(
        "*,product_categories(category_id),variants(id,colour_name,colour_hex,stock,sku),product_images(id,url,alt,sort)",
      )
      .eq("id", id)
      .maybeSingle(),
    supabase.from("product_private").select("*").eq("product_id", id).maybeSingle(),
  ]);
  if (!p) notFound();

  const initial: ProductFormValues = {
    id: p.id,
    name: p.name,
    slug: p.slug,
    price_pkr: String(p.price_pkr),
    compare_at_pkr: p.compare_at_pkr == null ? "" : String(p.compare_at_pkr),
    description: p.description ?? "",
    dimensions: p.dimensions ?? "",
    material_notes: p.material_notes ?? "",
    is_new: p.is_new,
    is_limited: p.is_limited,
    is_active: p.is_active,
    category_ids: p.product_categories.map((c: { category_id: string }) => c.category_id),
    variants: p.variants.map((v: { id: string; colour_name: string; colour_hex: string | null; stock: number; sku: string | null }) => ({
      id: v.id,
      colour_name: v.colour_name,
      colour_hex: v.colour_hex ?? "",
      stock: String(v.stock),
      sku: v.sku ?? "",
    })),
    images: [...p.product_images]
      .sort((a: { sort: number }, b: { sort: number }) => a.sort - b.sort)
      .map((i: { id: string; url: string; alt: string | null }) => ({ id: i.id, url: i.url, alt: i.alt ?? "" })),
    supplier_title: priv?.supplier_title ?? "",
    designer_reference: priv?.designer_reference ?? "",
    notes: priv?.notes ?? "",
  };

  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-8">
      <h1 className="mb-6 text-3xl">{p.name}</h1>
      {saved && <p className="mb-4 border border-hairline bg-ivory-deep px-3 py-2">Saved.</p>}
      {error && <p className="mb-4 border border-burgundy px-3 py-2">{error}</p>}
      {/* key remounts the form after each save so new variants pick up their database ids */}
      <ProductForm key={saved ?? "0"} categories={categories ?? []} initial={initial} />
    </main>
  );
}

export const instant = false;
