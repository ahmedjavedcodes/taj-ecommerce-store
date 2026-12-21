/**
 * A photo that is still to be shot: a flat grey 4:5 box with its name,
 * drawn the same way as the design's placeholder so it scales with its box.
 */
export function PhotoSlot({ label, className = "" }: { label: string; className?: string }) {
  return (
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" role="img" aria-label={label} className={`block ${className}`}>
      <rect width="400" height="500" fill="var(--placeholder)" />
      <text x="200" y="255" fontFamily="Arial, sans-serif" fontSize="18" fill="#8A867E" textAnchor="middle">
        {label}
      </text>
    </svg>
  );
}

/** "Crystal teddy clutch" -> "Crystal Teddy Clutch", as the design labels its empty slots. */
export const titleCase = (s: string) => s.replace(/\b\w/g, (c) => c.toUpperCase());
