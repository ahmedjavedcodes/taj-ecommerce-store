import type { Product } from "@/lib/products";
import { ProductCard } from "@/components/product/ProductCard";

/** The category-page grid: 2, 3, 4 or 6 across on desktop (4 by default), 1 or 2 on phone (1 by default). */
export function ProductGrid({ products, cols = 4, phoneCols = 1 }: { products: Product[]; cols?: 2 | 3 | 4 | 6; phoneCols?: 1 | 2 }) {
  return (
    <div
      className="grid grid-cols-[repeat(var(--dcg),minmax(0,1fr))] gap-x-4 gap-y-10 px-10 phone:grid-cols-[repeat(var(--cgc),minmax(0,1fr))] phone:gap-x-[10px] phone:gap-y-7 phone:px-4"
      style={{ "--dcg": cols, "--cgc": phoneCols } as React.CSSProperties}
    >
      {products.map((p) => (
        <ProductCard key={p.slug} product={p} variant="grid" peek={phoneCols === 1} />
      ))}
    </div>
  );
}
