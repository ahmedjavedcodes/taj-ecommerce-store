/**
 * The translucent square chip on product photos (SPEC.md section 3): 26px tall,
 * white at 55% with a blur. Tags ("New", "Sold out", "-22%") and the quick-view plus use it.
 */
export const chipBox = "box-border h-[26px] bg-white/55 backdrop-blur-[4px]";

export function TagChip({ text }: { text: string }) {
  const sale = text.startsWith("-");
  return (
    <span
      className={`${chipBox} inline-flex items-center px-[9px] text-[11px] tracking-[0.1em] uppercase ${sale ? "text-sale" : "text-ink"}`}
    >
      {text}
    </span>
  );
}

export function TagRow({ tags, className = "" }: { tags: string[]; className?: string }) {
  if (!tags.length) return null;
  return (
    <div className={`pointer-events-none absolute top-3 left-3 z-[2] flex items-start gap-[6px] ${className}`}>
      {tags.map((t) => (
        <TagChip key={t} text={t} />
      ))}
    </div>
  );
}
