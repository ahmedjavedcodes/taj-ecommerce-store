"use client";
import { useState } from "react";
import { DESK_COLS, GridToggle, PHONE_COLS, type DeskCols, type PhoneCols } from "@/components/category/GridToggle";
import { ProductGrid } from "@/components/category/ProductGrid";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { useFavourites } from "@/lib/favourites";
import type { Product } from "@/lib/products";

/** The hearted bags, from this browser's localStorage (SPEC.md 6.8), with the category grid toggles. */
export function FavouritesView({ products }: { products: Product[] }) {
  const { slugs, ready } = useFavourites();
  const [desk, setDesk] = useState<DeskCols>(4);
  const [phone, setPhone] = useState<PhoneCols>(2);
  // Nothing until the browser's list is read, so the empty state never flashes before the bags.
  if (!ready) return <div className="min-h-[50vh]" />;

  const items = slugs.map((s) => products.find((p) => p.slug === s)).filter((p): p is Product => Boolean(p));

  if (!items.length) {
    return (
      <div className="pb-6">
        <div className="flex flex-col items-center gap-2 border-t border-line px-5 pt-10 pb-2 text-center">
          <p className="m-0 text-[16px]">No favourites yet.</p>
          <p className="m-0 text-[14px] text-muted">Tap the heart on any bag to keep it here.</p>
        </div>
        <CategoryGrid />
      </div>
    );
  }

  return (
    <section aria-label="Favourites" className="pb-24">
      <div className="sticky top-[var(--hdr-offset,0px)] z-[5] mb-7 flex items-center justify-between gap-4 border-y border-line bg-paper px-10 py-4 transition-[top] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] phone:px-4 phone:py-[14px]">
        <span className="text-[14px] text-muted" aria-live="polite">
          {items.length} {items.length === 1 ? "bag" : "bags"}
        </span>
        <div className="flex items-center gap-2 phone:hidden">
          {DESK_COLS.map((c) => (
            <GridToggle key={c} cols={c} on={desk === c} onClick={() => setDesk(c)} />
          ))}
        </div>
        <div className="hidden items-center gap-[6px] phone:flex">
          {PHONE_COLS.map((c) => (
            <GridToggle key={c} cols={c} on={phone === c} onClick={() => setPhone(c)} />
          ))}
        </div>
      </div>
      <ProductGrid products={items} cols={desk} phoneCols={phone} />
    </section>
  );
}
