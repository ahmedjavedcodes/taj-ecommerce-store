import { requireAdmin } from "@/lib/admin/auth";
import ProductForm, { emptyProduct } from "../ProductForm";

export default async function NewProduct() {
  const { supabase } = await requireAdmin();
  const { data: categories } = await supabase.from("categories").select("id,name_en").order("sort");

  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-8">
      <h1 className="mb-6 text-3xl">Add bag</h1>
      <ProductForm categories={categories ?? []} initial={emptyProduct} />
    </main>
  );
}

export const instant = false;
