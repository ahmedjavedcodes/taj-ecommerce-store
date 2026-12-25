"use client";
import type { ProductColour } from "@/lib/products";

/** The swatch fill: a CSS gradient for multicolour, iridescent and two-tone colours, else the flat hex. */
export const swatchBackground = (c: ProductColour) => c.swatch ?? c.hex;

/**
 * The colour row on the quick view and the product page: one thin line with the chosen colour's name on
 * the left and round swatches on the right, a divider underneath. Nothing is chosen at first, so the label
 * says "Choose a colour" and no swatch is ringed. `warn` shows "Please choose a colour" under the row.
 */
export function ColourRow({
  colours,
  selected,
  onPick,
  warn,
  rowRef,
  size = 28,
}: {
  colours: ProductColour[];
  selected: number | null;
  onPick: (index: number) => void;
  warn: boolean;
  rowRef?: React.Ref<HTMLDivElement>;
  size?: number;
}) {
  return (
    <div ref={rowRef} className="scroll-mt-24 border-b border-[#E6E3DC] py-4">
      <div className="flex items-center justify-between gap-4">
        <p className="m-0 text-[15px] font-normal">{selected === null ? "Choose a colour" : colours[selected].name}</p>
        <div className="flex flex-wrap justify-end gap-[14px] pr-1">
          {colours.map((c, j) => (
            <button
              key={c.name}
              type="button"
              onClick={() => onPick(j)}
              aria-label={c.name}
              aria-pressed={j === selected}
              className="box-border cursor-pointer rounded-full border border-solid border-[rgba(0,0,0,0.12)] p-0 outline-offset-[3px]"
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
        <p role="alert" className="m-0 pt-3 text-[13px] text-sale">
          Please choose a colour
        </p>
      )}
    </div>
  );
}
