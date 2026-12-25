/** Thin line icons from the approved design. Stroke follows `currentColor` unless given. */

type P = { size?: number; strokeWidth?: number; className?: string; style?: React.CSSProperties };

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  "aria-hidden": true,
});

export const HEART_PATH =
  "M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.6 3.9 4.5 7.2 4.5c2 0 3.6 1.1 4.8 2.8 1.2-1.7 2.8-2.8 4.8-2.8 3.3 0 5.6 3.1 4.4 6.6-1.7 4.8-9.2 9.4-9.2 9.4z";

export function HeartIcon({ size = 21, strokeWidth = 1.3, filled = false, className, style }: P & { filled?: boolean }) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth} strokeLinejoin="round" className={`heart-icon ${className ?? ""}`} style={style}>
      <path d={HEART_PATH} fill={filled ? "currentColor" : "none"} />
    </svg>
  );
}

export function PlusIcon({ size = 22, strokeWidth = 1.3, className, style }: P) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth} strokeLinecap="round" className={className} style={style}>
      <path d="M12 4v16M4 12h16" />
    </svg>
  );
}

export function CloseIcon({ size = 22, strokeWidth = 1.4, className }: P) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M5 5l14 14M19 5L5 19" />
    </svg>
  );
}

export function MenuIcon({ size = 24, strokeWidth = 1.6, className }: P) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth} strokeLinecap="round" className={className}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function SearchIcon({ size = 22, strokeWidth = 1.6, className }: P) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth} strokeLinecap="round" className={className}>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  );
}

export function BagIcon({ size = 22, strokeWidth = 1.6, className }: P) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M5 8h14l-1 12H6z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  );
}

export function WhatsAppIcon({ size = 20, strokeWidth = 1.6, className }: P) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M4 20l1.3-3.9A8 8 0 1 1 8 18.7z" />
      <path d="M9.5 9.5c0 2.5 2.5 5 5 5l1-1.5-2-1-1 1c-.8-.4-1.6-1.2-2-2l1-1-1-2z" />
    </svg>
  );
}

export function TrashIcon({ size = 16, strokeWidth = 1.5, className }: P) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M4 7h16" />
      <path d="M10 11v6M14 11v6" />
      <path d="M6 7l1 13h10l1-13" />
      <path d="M9 7V4h6v3" />
    </svg>
  );
}

export function InfoIcon({ size = 14, strokeWidth = 1.4, className }: P) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" />
      <path d="M12 7.5h.01" strokeWidth={2.2} />
    </svg>
  );
}
