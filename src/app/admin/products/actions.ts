"use server";
import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { CATALOGUE_TAG } from "@/lib/catalogue";
import { requireAdmin } from "@/lib/admin/auth";

export type FormState = { error?: string };

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const orNull = (v: string) => (v === "" ? null : v);
const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

function explain(e: { code?: string; message: string }, what: string) {
  if (e.code === "23505") return `${what}: that slug or SKU is already used by another record.`;
  if (e.code === "23503") return `${what}: it is still referenced by an order, so it cannot be removed.`;
  return `${what}: ${e.message}`;
}

type Parsed = {
  id: string | null;
  product: {
    slug: string;
    name: string;
    price_pkr: number;
    compare_at_pkr: number | null;
    description: string | null;
    dimensions: string | null;
    material_notes: string | null;
    is_new: boolean;
    is_limited: boolean;
    is_active: boolean;
  };
  category_ids: string[];
  variants: { id: string | null; colour_name: string; colour_hex: string | null; stock: number; sku: string | null }[];
  images: { id: string | null; url: string; alt: string | null }[];
  priv: { supplier_title: string | null; designer_reference: string | null; notes: string | null };
};

function parse(formData: FormData): Parsed | string {
  let raw: Record<string, unknown>;
  try {
    raw = JSON.parse(String(formData.get("payload")));
  } catch {
    return "The form data could not be read. Reload the page and try again.";
  }
  const name = str(raw.name);
  if (!name) return "Name is required.";
  const slug = slugify(str(raw.slug) || name);
  if (!slug) return "Slug is required.";

  const price = Number(str(raw.price_pkr));
  if (!Number.isInteger(price) || price < 0) return "Price must be a whole number of rupees.";
  const cmpRaw = str(raw.compare_at_pkr);
  const compare = cmpRaw === "" ? null : Number(cmpRaw);
  if (compare !== null && (!Number.isInteger(compare) || compare < 0)) return "Compare-at price must be a whole number.";

  const category_ids = Array.isArray(raw.category_ids) ? raw.category_ids.map(str).filter(Boolean) : [];
  if (category_ids.length === 0) return "Pick at least one category.";

  const variantsIn = Array.isArray(raw.variants) ? (raw.variants as Record<string, unknown>[]) : [];
  if (variantsIn.length === 0) return "Add at least one colour (use \"Standard\" if the bag has no colour options).";
  const variants: Parsed["variants"] = [];
  const seenColours = new Set<string>();
  for (const v of variantsIn) {
    const colour_name = str(v.colour_name);
    if (!colour_name) return "Every colour needs a name.";
    if (seenColours.has(colour_name.toLowerCase())) return `Colour "${colour_name}" is listed twice.`;
    seenColours.add(colour_name.toLowerCase());
    const hex = str(v.colour_hex);
    if (hex && !/^#[0-9a-fA-F]{6}$/.test(hex)) return `Colour "${colour_name}": hex must look like #B5683A.`;
    const stock = Number(str(v.stock) || "0");
    if (!Number.isInteger(stock) || stock < 0) return `Colour "${colour_name}": stock must be 0 or more.`;
    variants.push({ id: orNull(str(v.id)), colour_name, colour_hex: orNull(hex), stock, sku: orNull(str(v.sku)) });
  }

  const imagesIn = Array.isArray(raw.images) ? (raw.images as Record<string, unknown>[]) : [];
  const images: Parsed["images"] = [];
  for (const i of imagesIn) {
    const url = str(i.url);
    if (!url) continue;
    if (!/^https:\/\//.test(url) && !/^\/products\/[a-z0-9-]+\/[\w.-]+$/.test(url))
      return `Image must be an https:// link or a /products/... path (${url}).`;
    images.push({ id: orNull(str(i.id)), url, alt: orNull(str(i.alt)) });
  }

  return {
    id: orNull(str(raw.id)),
    product: {
      slug,
      name,
      price_pkr: price,
      compare_at_pkr: compare,
      description: orNull(str(raw.description)),
      dimensions: orNull(str(raw.dimensions)),
      material_notes: orNull(str(raw.material_notes)),
      is_new: raw.is_new === true,
      is_limited: raw.is_limited === true,
      is_active: raw.is_active === true,
    },
    category_ids,
    variants,
    images,
    priv: {
      supplier_title: orNull(str(raw.supplier_title)),
      designer_reference: orNull(str(raw.designer_reference)),
      notes: orNull(str(raw.notes)),
    },
  };
}

export async function saveProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const p = parse(formData);
  if (typeof p === "string") return { error: p };

  const isNew = p.id === null;
  let id = p.id;
  if (isNew) {
    const { data, error } = await supabase.from("products").insert(p.product).select("id").single();
    if (error) return { error: explain(error, "Could not save the bag") };
    id = data.id as string;
  } else {
    const { error } = await supabase.from("products").update(p.product).eq("id", id!);
    if (error) return { error: explain(error, "Could not save the bag") };
  }
  const productId = id!;

  // The rest are separate writes (no transaction through the API). Once the bag exists,
  // a failure sends the admin to its edit page with the message, so nothing is inserted twice.
  const problem = await syncRest(supabase, productId, p);
  if (problem) {
    if (isNew) redirect(`/admin/products/${productId}?error=${encodeURIComponent(problem)}`);
    return { error: problem };
  }

  updateTag(CATALOGUE_TAG); // the shop shows the change straight away
  revalidatePath("/admin");
  redirect(`/admin/products/${productId}?saved=${Date.now()}`);
}

type Db = Awaited<ReturnType<typeof requireAdmin>>["supabase"];

async function syncRest(supabase: Db, productId: string, p: Parsed): Promise<string | null> {
  // Categories: keep existing positions, append new memberships at the end of their category.
  const { data: existing, error: e1 } = await supabase
    .from("product_categories")
    .select("category_id")
    .eq("product_id", productId);
  if (e1) return explain(e1, "Could not read categories");
  const have = new Set((existing ?? []).map((r) => r.category_id as string));
  const want = new Set(p.category_ids);

  const removed = [...have].filter((c) => !want.has(c));
  if (removed.length) {
    const { error } = await supabase.from("product_categories").delete().eq("product_id", productId).in("category_id", removed);
    if (error) return explain(error, "Could not remove categories");
  }
  const added = [...want].filter((c) => !have.has(c));
  if (added.length) {
    const { data: tops } = await supabase
      .from("product_categories")
      .select("category_id,sort")
      .in("category_id", added)
      .order("sort", { ascending: false });
    const max = new Map<string, number>();
    for (const t of tops ?? []) if (!max.has(t.category_id)) max.set(t.category_id, t.sort);
    const { error } = await supabase
      .from("product_categories")
      .insert(added.map((category_id) => ({ product_id: productId, category_id, sort: (max.get(category_id) ?? 0) + 1 })));
    if (error) return explain(error, "Could not add categories");
  }

  // Variants: update by id, insert new, delete removed (blocked if an order uses it).
  const { data: vs } = await supabase.from("variants").select("id").eq("product_id", productId);
  const keepV = new Set(p.variants.map((v) => v.id).filter(Boolean) as string[]);
  const dropV = (vs ?? []).map((v) => v.id as string).filter((x) => !keepV.has(x));
  if (dropV.length) {
    const { error } = await supabase.from("variants").delete().in("id", dropV);
    if (error) return explain(error, "Could not remove a colour");
  }
  for (const v of p.variants) {
    const row = { product_id: productId, colour_name: v.colour_name, colour_hex: v.colour_hex, stock: v.stock, sku: v.sku };
    const { error } = v.id
      ? await supabase.from("variants").update(row).eq("id", v.id).eq("product_id", productId)
      : await supabase.from("variants").insert(row);
    if (error) return explain(error, `Could not save colour "${v.colour_name}"`);
  }

  // Images: same approach; list order becomes sort order.
  const { data: ims } = await supabase.from("product_images").select("id").eq("product_id", productId);
  const keepI = new Set(p.images.map((i) => i.id).filter(Boolean) as string[]);
  const dropI = (ims ?? []).map((i) => i.id as string).filter((x) => !keepI.has(x));
  if (dropI.length) {
    const { error } = await supabase.from("product_images").delete().in("id", dropI);
    if (error) return explain(error, "Could not remove an image");
  }
  for (const [sort, i] of p.images.entries()) {
    const row = { product_id: productId, url: i.url, alt: i.alt, sort };
    const { error } = i.id
      ? await supabase.from("product_images").update(row).eq("id", i.id).eq("product_id", productId)
      : await supabase.from("product_images").insert(row);
    if (error) return explain(error, "Could not save an image");
  }

  // Internal supplier details (admin-only table).
  const { error: e2 } = await supabase.from("product_private").upsert({ product_id: productId, ...p.priv });
  if (e2) return explain(e2, "Could not save supplier details");
  return null;
}

export async function deleteProduct(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData.get("id"));
  if (!id) redirect("/admin");
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) {
    const msg = error.code === "23503" ? "This bag is in an order and cannot be deleted. Untick Active to hide it instead." : error.message;
    redirect(`/admin/products/${id}?error=${encodeURIComponent(msg)}`);
  }
  updateTag(CATALOGUE_TAG);
  revalidatePath("/admin");
  redirect("/admin?deleted=1");
}
