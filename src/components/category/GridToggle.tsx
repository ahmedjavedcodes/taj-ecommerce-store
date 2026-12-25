"use client";

/**
 * A grid-size button drawn as that many thin columns, so the icon shows exactly how many bags
 * go across (owner's request: the design's 2x2 icon read as "2 across" but showed 4).
 */
export function GridToggle({ cols, on, onClick }: { cols: number; on: boolean; onClick: () => void }) {
  const bar = cols >= 6 ? 3 : cols >= 4 ? 4 : 6;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${cols} ${cols === 1 ? "bag" : "bags"} per row`}
      aria-pressed={on}
      title={`${cols} across`}
      className="flex h-9 min-w-9 cursor-pointer items-center justify-center border-none bg-transparent px-1 p-0"
    >
      <span className="flex gap-[2px]" aria-hidden="true">
        {Array.from({ length: cols }, (_, i) => (
          <span key={i} className="transition-colors duration-150" style={{ width: bar, height: 16, background: on ? "var(--ink)" : "#CFCCC6" }} />
        ))}
      </span>
    </button>
  );
}

/** Desktop: 2, 3, 4 or 6 across (4 is the default). Phone: 1 or 2 across (1 is the default, owner's request). */
export const DESK_COLS = [2, 3, 4, 6] as const;
export const PHONE_COLS = [1, 2] as const;
export type DeskCols = (typeof DESK_COLS)[number];
export type PhoneCols = (typeof PHONE_COLS)[number];
