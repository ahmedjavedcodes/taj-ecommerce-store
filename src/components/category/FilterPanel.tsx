"use client";
import { useRef } from "react";
import { buttonClass } from "@/components/ui/Button";
import { CloseIcon } from "@/components/ui/icons";
import { useDialog } from "@/components/ui/useDialog";
import { SORTS, type Filters, type filterOptions } from "@/lib/filters";

const sectionLabel = "m-0 mb-[14px] text-[12px] tracking-[0.16em] text-muted-2 uppercase";
const section = "border-b border-line py-[22px]";

/** The square option chip from category.html (.chip): black when on. */
export function OptionChip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`inline-flex h-10 cursor-pointer items-center gap-[6px] border px-[14px] text-[14px] ${
        on ? "border-ink bg-ink text-paper" : "border-[#E1DDD5] bg-paper text-ink hover:border-ink"
      }`}
    >
      {children}
    </button>
  );
}

/**
 * Filter & sort (design: category-filter-open.html). Desktop: a drawer from the right, 460px.
 * Phone: a bottom sheet like the quick view. Filters apply live; the button shows the count.
 */
export function FilterPanel({
  filters,
  options,
  shown,
  onChange,
  onClear,
  onClose,
}: {
  filters: Filters;
  options: ReturnType<typeof filterOptions>;
  shown: number;
  onChange: (f: Filters) => void;
  onClear: () => void;
  onClose: () => void;
}) {
  const panel = useRef<HTMLDivElement>(null);
  useDialog(panel, onClose);
  const toggle = (key: "price" | "colour" | "type", v: string) => {
    const cur = filters[key];
    onChange({ ...filters, [key]: cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v] });
  };
  const count = (n: number, on: boolean) => <span className={`text-[11px] ${on ? "text-[#BDBAB3]" : "text-[#8A867E]"}`}>{n}</span>;

  return (
    <>
      <div onClick={onClose} aria-hidden="true" className="fixed inset-0 z-[60] bg-[rgba(14,14,14,0.45)] animate-[fade-in_.25s_ease]" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label="Filter and sort"
        className="fixed bottom-0 left-1/2 z-[61] flex max-h-[88dvh] w-[min(560px,100%)] [transform:translateX(-50%)] flex-col rounded-t-[14px] bg-paper text-ink animate-[sheet-up_.35s_cubic-bezier(.2,.8,.2,1)] desk:top-0 desk:right-0 desk:left-auto desk:max-h-none desk:w-[460px] desk:[transform:none] desk:rounded-none desk:animate-[bag-in_.35s_cubic-bezier(.2,.8,.2,1)]"
      >
        <div className="flex justify-center pt-[10px] pb-1 desk:hidden">
          <span className="h-1 w-10 rounded-[2px] bg-[#D6D3CD]" />
        </div>
        <div className="flex items-center justify-between border-b border-line py-[14px] pr-3 pl-6">
          <h2 className="m-0 text-[16px] font-semibold tracking-[0.12em] uppercase">Filter &amp; sort</h2>
          <button
            type="button"
            data-autofocus
            onClick={onClose}
            aria-label="Close filters"
            className="flex size-11 cursor-pointer items-center justify-center border-none bg-transparent p-0"
          >
            <CloseIcon size={22} strokeWidth={1.4} />
          </button>
        </div>

        <div className="flex-[1_1_auto] overflow-y-auto px-6">
          <div className={section}>
            <p className={sectionLabel}>Sort</p>
            <div className="flex flex-col" role="radiogroup" aria-label="Sort">
              {SORTS.map((s) => {
                const on = filters.sort === s.key;
                return (
                  <button
                    key={s.key}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => onChange({ ...filters, sort: s.key })}
                    className="flex h-[42px] cursor-pointer items-center justify-between border-none bg-transparent p-0 text-left text-[15px] text-ink"
                  >
                    {s.label}
                    <span
                      className="box-border size-4 rounded-full shadow-[inset_0_0_0_3px_#FFFFFF]"
                      style={{ border: on ? "1.5px solid var(--ink)" : "1px solid #BDBAB3", background: on ? "var(--ink)" : "#FFFFFF" }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className={section}>
            <p className={sectionLabel}>Price</p>
            <div className="flex flex-wrap gap-2">
              {options.prices.map((b) => {
                const on = filters.price.includes(b.key);
                return (
                  <OptionChip key={b.key} on={on} onClick={() => toggle("price", b.key)}>
                    {b.label}
                    {count(b.count, on)}
                  </OptionChip>
                );
              })}
            </div>
          </div>

          {options.colours.length > 0 && (
            <div className={section}>
              <p className={sectionLabel}>Colour</p>
              <div className="flex flex-wrap gap-[14px]">
                {options.colours.map((c) => {
                  const on = filters.colour.includes(c.key);
                  return (
                    <button
                      key={c.key}
                      type="button"
                      onClick={() => toggle("colour", c.key)}
                      aria-pressed={on}
                      aria-label={c.label}
                      title={c.label}
                      className="size-[30px] cursor-pointer rounded-full border-none p-0 shadow-[inset_0_0_0_1px_rgba(14,14,14,0.18)] outline-offset-[3px]"
                      style={{ background: c.hex, outline: on ? "1.5px solid var(--ink)" : "1px solid transparent" }}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {options.types.length > 1 && (
            <div className={section}>
              <p className={sectionLabel}>Type</p>
              <div className="flex flex-wrap gap-2">
                {options.types.map((t) => {
                  const on = filters.type.includes(t.key);
                  return (
                    <OptionChip key={t.key} on={on} onClick={() => toggle("type", t.key)}>
                      {t.label}
                      {count(t.count, on)}
                    </OptionChip>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-4 border-t border-line px-6 pt-4 pb-5">
          <button type="button" onClick={onClear} className={buttonClass("outline", "lg", "h-[52px] flex-none px-[22px]")}>
            Clear all
          </button>
          <button type="button" onClick={onClose} className={buttonClass("dark", "lg", "h-[52px] flex-[1_1_auto]")}>
            Show {shown} {shown === 1 ? "bag" : "bags"}
          </button>
        </div>
      </div>
    </>
  );
}
