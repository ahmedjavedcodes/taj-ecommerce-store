"use client";
import { useEffect } from "react";
import { trackPurchase, type PixelItem } from "@/lib/pixels";
import { bagData, track } from "@/lib/track";

/**
 * Sends the purchase event once per order, on the thank-you page. Reloading the page or opening
 * the link again later sends nothing, so a sale is never counted twice.
 */
export function TrackPurchase({ orderId, orderNo, items, total }: { orderId: string; orderNo: number; items: PixelItem[]; total: number }) {
  useEffect(() => {
    const key = `taj-tracked:${orderId}`;
    try {
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, "1");
    } catch {}
    trackPurchase(orderId, orderNo, items, total);
    track("order", {
      data: { order_id: orderId, ...bagData(items.map((i) => ({ slug: i.id, name: i.name, colour: i.colour ?? "", price: i.price, qty: i.qty }))) },
    });
    // Only the order matters; the other props come from the same order.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);
  return null;
}
