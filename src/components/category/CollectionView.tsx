"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { buttonClass } from "@/components/ui/Button";
import { applyFilters, filterCount, filterOptions, filtersToSearch, NO_FILTERS, parseFilters, type Filters } from "@/lib/filters";
import type { Product } from "@/lib/products";
import { FilterPanel, OptionChip } from "./FilterPanel";
import { DESK_COLS, GridToggle, PHONE_COLS, type DeskCols, type PhoneCols } from "./GridToggle";
import { ProductGrid } from "./ProductGrid";

function FilterIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
      <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
      <circle cx="16" cy="7" r="2" />
      <circle cx="10" cy="17" r="2" />
    </svg>
  );
}

/**
 * Category page body (SPEC.md 6.5, design: category.html): sticky toolbar, the grid, the
 * Filter & sort panel and, on phone, a floating Filter & sort button. Filters live in the URL.
 */
export function CollectionView({ products, label }: { products: Product[]; label: string }) {
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [panel, setPanel] = useState(false);
  const [desk, setDesk] = useState<DeskCols>(4);
  const [phone, setPhone] = useState<PhoneCols>(2);

  // Read the filters from the URL once in the browser (links with ?type=… can be shared).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the URL is only readable in the browser
    setFilters(parseFilters(window.location.search));
  }, []);

  const update = useCallback((f: Filters) => {
    setFilters(f);
    window.history.replaceState(null, "", window.location.pathname + filtersToSearch(f));
  }, []);
  const clear = useCallback(() => update(NO_FILTERS), [update]);
  const close = useCallback(() => setPanel(false), []);

  const options = useMemo(() => filterOptions(products), [products]);
  const shown = useMemo(() => applyFilters(products, filters), [products, filters]);
  const n = filterCount(filters);
  const fltLabel = `Filter & sort${n ? ` (${n})` : ""}`;
  const countLabel = `${shown.length} ${shown.length === 1 ? "bag" : "bags"}`;
  const quickTypes = options.types.length > 1;

  return (
    <>
      <div className="sticky top-[var(--hdr-offset,0px)] z-[5] mb-7 transition-[top] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] flex items-center justify-between gap-4 border-y border-line bg-paper px-10 py-4 phone:px-4 phone:py-[14px]">
        <div className="flex items-center gap-7 phone:hidden">
          <span className="text-[14px] text-muted" aria-live="polite">
            {countLabel}
          </span>
          <button
            type="button"
            onClick={() => setPanel(true)}
            className="flex h-10 cursor-pointer items-center gap-[10px] border-none bg-transparent p-0 text-[13px] font-semibold tracking-[0.14em] text-ink uppercase"
          >
            <FilterIcon />
            {fltLabel}
          </button>
        </div>
        <div className="flex items-center gap-2 phone:hidden">
          {quickTypes && (
            <>
              <OptionChip on={!filters.type.length} onClick={() => update({ ...filters, type: [] })}>
                All
              </OptionChip>
              {options.types.map((t) => (
                <OptionChip
                  key={t.key}
                  on={filters.type.length === 1 && filters.type[0] === t.key}
                  onClick={() => update({ ...filters, type: [t.key] })}
                >
                  {t.label}
                </OptionChip>
              ))}
              <span className="mr-[10px] ml-4 h-6 w-px bg-[#E1DDD5]" />
            </>
          )}
          {DESK_COLS.map((c) => (
            <GridToggle key={c} cols={c} on={desk === c} onClick={() => setDesk(c)} />
          ))}
        </div>

        <span className="hidden text-[14px] text-muted phone:inline">{countLabel}</span>
        <div className="hidden items-center gap-[6px] phone:flex">
          {PHONE_COLS.map((c) => (
            <GridToggle key={c} cols={c} on={phone === c} onClick={() => setPhone(c)} />
          ))}
        </div>
      </div>

      <section aria-label={label} className="pb-24">
        <ProductGrid products={shown} cols={desk} phoneCols={phone} />
        {shown.length === 0 && (
          <div className="flex flex-col items-center gap-4 px-5 py-10 text-center">
            <p className="m-0 text-[16px]">No bags match these filters.</p>
            <button type="button" onClick={clear} className={buttonClass("dark", "photo", "min-w-0 px-7")}>
              Clear filters
            </button>
          </div>
        )}
      </section>

      <button
        type="button"
        onClick={() => setPanel(true)}
        className="fixed bottom-5 left-1/2 z-40 hidden h-[50px] min-w-[210px] -translate-x-1/2 cursor-pointer items-center justify-center gap-[10px] border-none bg-paper px-[26px] text-[15px] font-bold text-ink shadow-[0_6px_24px_rgba(14,14,14,0.16)] phone:flex"
      >
        <FilterIcon />
        {fltLabel}
      </button>

      {panel && <FilterPanel filters={filters} options={options} shown={shown.length} onChange={update} onClear={clear} onClose={close} />}
    </>
  );
}
