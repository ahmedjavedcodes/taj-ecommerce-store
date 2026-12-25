"use client";
import type { ProductColour } from "@/lib/products";
import { InfoIcon } from "@/components/ui/icons";

/** The swatch fill: a CSS gradient for multicolour, iridescent and two-tone colours, else the flat hex. */
export const swatchBackground = (c: ProductColour) => c.swatch ?? c.hex;

/**
 * The colour row on the quick view and the product page: the chosen colour's name, then the round swatches
 * underneath, left-aligned and wrapping onto more lines when there are many (owner's request), a divider below. Nothing is chosen at first, so the label
 * says "Choose a colour" and no swatch is ringed. `warn` shows "Please choose a colour" under the row.
 */
export function ColourRow({
  colours,
  selected,
  onPick,
  warn,
  rowRef,
  size = 28,
  productName,
  compact = false,
}: {
  colours: ProductColour[];
  selected: number | null;
  onPick: (index: number) => void;
  warn: boolean;
  rowRef?: React.Ref<HTMLDivElement>;
  size?: number;
  /** Shown in a short hint above the colours ("Tap a colour to see the <name> in it"): it tells the visitor the
   * swatches change the photo, and puts the bag's name in the page text for search. */
  productName?: string;
  /** The quick view and the product page's fixed bar: no divider, smaller and closer swatches, and no colour-name
   * line (the picked colour shows next to the bag's name there instead, owner's request). */
  compact?: boolean;
}) {
  return (
    <div ref={rowRef} className={compact ? "pb-3" : "scroll-mt-24 border-b border-[#E6E3DC] pt-3 pb-4"}>
      <div className={`flex flex-col ${compact ? "gap-2" : "gap-3"}`}>
        {productName && colours.length > 1 && (
          <p className="m-0 -mb-1 flex items-center gap-[6px] text-[13px] text-muted">
            <InfoIcon size={14} className="flex-none" />
            Tap a colour to see the {productName} in it
          </p>
        )}
        {!compact && <p className="m-0 text-[15px] font-normal">{selected === null ? "Choose a colour" : colours[selected].name}</p>}
        <div className={`flex flex-wrap pl-1 ${compact ? "gap-[10px] py-[3px]" : "gap-[14px]"}`}>
          {colours.map((c, j) => (
            <button
              key={c.name}
              type="button"
              onClick={() => onPick(j)}
              aria-label={c.name}
              aria-pressed={j === selected}
              className={`box-border cursor-pointer rounded-full border border-solid border-[rgba(0,0,0,0.12)] p-0 ${compact ? "outline-offset-2" : "outline-offset-[3px]"}`}
              style={{
                width: size,
                height: size,
                background: swatchBackground(c),
                outline: j === selected ? "1px solid var(--ink)" : "1px solid transparent",
              }}
            />
          ))}
        </div>
      </div>
      {warn && (
        <p role="alert" className={`m-0 text-[13px] text-sale ${compact ? "pt-1" : "pt-3"}`}>
          Please choose a colour
        </p>
      )}
    </div>
  );
}
