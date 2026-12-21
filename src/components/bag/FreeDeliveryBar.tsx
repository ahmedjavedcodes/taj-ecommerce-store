import { formatPKR } from "@/lib/format";
import { FREE_DELIVERY_FROM, toFreeDelivery } from "@/lib/delivery";

function TruckIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 6h11v10H2zM13 10h4l3 3v3h-7z" />
      <circle cx="6" cy="17.5" r="1.6" />
      <circle cx="16.5" cy="17.5" r="1.6" />
    </svg>
  );
}

/**
 * "You're Rs.X away from free delivery" with a thin progress line and a small truck riding its end
 * (owner's request, after a reference). Black and white to match the store; no gold.
 */
export function FreeDeliveryBar({ subtotal, className = "" }: { subtotal: number; className?: string }) {
  const left = toFreeDelivery(subtotal);
  const pct = Math.min(100, Math.round((subtotal / FREE_DELIVERY_FROM) * 100));
  return (
    <div className={`flex flex-col gap-3 border border-line px-4 pt-3 pb-3 ${className}`}>
      <p className="m-0 flex items-center gap-2 text-[14px]" aria-live="polite">
        <TruckIcon />
        {left > 0 ? (
          <span>
            You&apos;re <strong className="font-semibold tabular-nums">{formatPKR(left)}</strong> away from free delivery
          </span>
        ) : (
          <span className="font-semibold">You&apos;ve got free delivery</span>
        )}
      </p>
      <div
        role="progressbar"
        aria-label="Progress to free delivery"
        aria-valuemin={0}
        aria-valuemax={FREE_DELIVERY_FROM}
        aria-valuenow={Math.min(subtotal, FREE_DELIVERY_FROM)}
        className="relative mx-[11px] h-[3px] bg-line"
      >
        <div className="absolute inset-y-0 left-0 bg-ink transition-[width] duration-500 ease-[cubic-bezier(.2,.8,.2,1)]" style={{ width: `${pct}%` }} />
        <span
          className="absolute top-1/2 flex size-[22px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-ink text-paper transition-[left] duration-500 ease-[cubic-bezier(.2,.8,.2,1)]"
          style={{ left: `${pct}%` }}
        >
          <TruckIcon />
        </span>
      </div>
      <div className="flex justify-between text-[12px] text-muted tabular-nums">
        <span>{formatPKR(subtotal)}</span>
        <span>Free delivery at {formatPKR(FREE_DELIVERY_FROM)}</span>
      </div>
    </div>
  );
}
