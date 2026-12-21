import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";

type Row = {
  id: string;
  slug: string;
  name: string;
  price_pkr: number;
  compare_at_pkr: number | null;
  is_active: boolean;
  product_categories: { categories: { slug: string; name_en: string } | null }[];
  variants: { stock: number }[];
};

const pkr = (n: number) => `PKR ${n.toLocaleString("en-US")}`;

export default async function AdminHome({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; deleted?: string; error?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const { category, deleted, error } = await searchParams;

  const [{ data: cats }, { data }] = await Promise.all([
    supabase.from("categories").select("slug,name_en").order("sort"),
    supabase
      .from("products")
      .select(
        "id,slug,name,price_pkr,compare_at_pkr,is_active,product_categories(categories(slug,name_en)),variants(stock)",
      )
      .order("name"),
  ]);

  const all = (data ?? []) as unknown as Row[];
  const rows = category
    ? all.filter((p) => p.product_categories.some((pc) => pc.categories?.slug === category))
    : all;

  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl">Bags ({rows.length})</h1>
        <Link href="/admin/products/new" className="bg-burgundy px-4 py-2 text-ivory">
          Add bag
        </Link>
      </div>

      {deleted && <p className="mb-4 border border-hairline bg-ivory-deep px-3 py-2">Bag deleted.</p>}
      {error && <p className="mb-4 border border-burgundy px-3 py-2">{error}</p>}

      <nav className="mb-4 flex flex-wrap gap-2 text-sm">
        <Link
          href="/admin"
          className={`border px-3 py-1 ${!category ? "border-burgundy bg-burgundy text-ivory" : "border-hairline"}`}
        >
          All ({all.length})
        </Link>
        {(cats ?? []).map((c) => (
          <Link
            key={c.slug}
            href={`/admin?category=${c.slug}`}
            className={`border px-3 py-1 ${category === c.slug ? "border-burgundy bg-burgundy text-ivory" : "border-hairline"}`}
          >
            {c.name_en}
          </Link>
        ))}
      </nav>

      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-hairline">
            <th className="py-2 pr-3">Name</th>
            <th className="py-2 pr-3">Categories</th>
            <th className="py-2 pr-3">Price</th>
            <th className="py-2 pr-3">Stock</th>
            <th className="py-2" />
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => {
            const stock = p.variants.reduce((sum, v) => sum + v.stock, 0);
            return (
              <tr key={p.id} className="border-b border-hairline align-top">
                <td className="py-2 pr-3">
                  <Link href={`/admin/products/${p.id}`} className="underline">
                    {p.name}
                  </Link>
                  {!p.is_active && <span className="ml-2 bg-accent px-1.5 py-0.5 text-xs text-ivory">Hidden</span>}
                </td>
                <td className="py-2 pr-3">
                  {p.product_categories.map((pc) => pc.categories?.name_en).filter(Boolean).join(", ")}
                </td>
                <td className="py-2 pr-3 whitespace-nowrap">
                  {pkr(p.price_pkr)}
                  {p.compare_at_pkr && <span className="ml-2 line-through opacity-50">{pkr(p.compare_at_pkr)}</span>}
                </td>
                <td className="py-2 pr-3">{stock === 0 ? <strong>Sold out</strong> : stock}</td>
                <td className="py-2 text-right">
                  <Link href={`/admin/products/${p.id}`} className="underline">
                    Edit
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {rows.length === 0 && <p className="py-6">No bags yet.</p>}
    </main>
  );
}

export const instant = false;
