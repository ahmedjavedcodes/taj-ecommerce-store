"use client";
import { useSyncExternalStore } from "react";
import { DELIVERY_DAYS, deliveryWindow, formatWindow } from "@/lib/delivery";

const noop = () => () => {};

/**
 * "Arrives Thu 24 – Fri 25 Dec (4–5 business days)". The dates are worked out in the visitor's
 * browser from today's date in Pakistan; the prebuilt page shows only "4–5 business days", so it
 * never shows a stale date.
 */
export function DeliveryEstimate({ className = "" }: { className?: string }) {
  const dates = useSyncExternalStore(noop, () => formatWindow(deliveryWindow()), () => null);
  const days = `${DELIVERY_DAYS.from}–${DELIVERY_DAYS.to} business days`;
  return (
    <span className={className}>
      {dates ? (
        <>
          Arrives <strong className="font-semibold">{dates}</strong> ({days})
        </>
      ) : (
        <>Arrives in {days}</>
      )}
    </span>
  );
}
