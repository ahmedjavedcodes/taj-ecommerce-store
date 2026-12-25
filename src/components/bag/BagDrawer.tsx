"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { buttonClass } from "@/components/ui/Button";
import { CloseIcon, TrashIcon } from "@/components/ui/icons";
import { deliveryFor } from "@/lib/delivery";
import { formatPKR } from "@/lib/format";
import { lineFor, needsColour, type Product } from "@/lib/products";
import { categories } from "@/lib/nav";
import { bagMessage, waLink } from "@/lib/whatsapp";
import { useBag } from "./BagProvider";
import { FreeDeliveryBar } from "./FreeDeliveryBar";
import { DeliveryEstimate } from "./DeliveryEstimate";

const tileImage: Record<string, string> = {
  "Fancy Clutches": "/images/tile-clutches.jpg",
  "Cross-body": "/images/tile-crossbody.jpg",
  "Premium Bags": "/images/tile-premium.jpg",
  Totes: "/images/tile-totes.jpg",
};

const FOCUSABLE = 'button:not([disabled]), [href], input, [tabindex]:not([tabindex="-1"])';
const label = "m-0 text-[12px] tracking-[0.16em] text-muted-2 uppercase";

/**
 * The bag drawer (SPEC.md 6.7, design: bag-drawer-filled.html). Right-side panel 460px wide,
 * full screen on phone. Empty: category tiles and new arrivals to add. Filled: the lines with
 * quantity and a delete (bin) button, then delivery, total, Checkout and Order on WhatsApp. ("Complete the look"
 * was removed at the owner's request: it pulled the eye away from checking out.)
 */
export function BagDrawer({ newArrivals }: { newArrivals: Product[] }) {
  const { lines, count, subtotal, open, setOpen, setQty, remove, add } = useBag();
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Next frame: when the quick view opened the bag, it has handed focus back to its plus by then,
    // so that is where focus returns when the bag closes.
    const raf = requestAnimationFrame(() => {
      opener.current = document.activeElement;
      panel.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return setOpen(false);
      if (e.key !== "Tab" || !panel.current) return;
      const items = Array.from(panel.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
      const back = opener.current;
      if (back instanceof HTMLElement && back.isConnected) requestAnimationFrame(() => back.focus());
    };
  }, [open, setOpen]);

  if (!open) return null;

  const addable = (p: Product) => lineFor(p) !== null;
  const suggestNew = newArrivals.filter(addable).slice(0, 4);
  const delivery = deliveryFor(subtotal);
  const wa = lines.length ? waLink(bagMessage(lines, subtotal, delivery)) : null;
  const close = () => setOpen(false);

  return (
    <>
      <div onClick={close} aria-hidden="true" className="fixed inset-0 z-[70] bg-[rgba(14,14,14,0.45)] animate-[fade-in_.25s_ease]" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label="Your bag"
        className="fixed top-0 right-0 bottom-0 z-[71] flex w-[min(460px,100%)] flex-col bg-paper text-ink animate-[bag-in_.35s_cubic-bezier(.2,.8,.2,1)]"
      >
        <div className="flex items-center justify-between border-b border-line pt-[18px] pr-3 pb-4 pl-6">
          <h2 className="m-0 text-[18px] font-bold tracking-[0.08em] uppercase">
            Your bag{" "}
            {count > 0 && <span className="align-super text-[12px] font-medium">{count}</span>}
          </h2>
          <button
            type="button"
            data-autofocus
            onClick={close}
            aria-label="Close bag"
            className="flex size-11 cursor-pointer items-center justify-center border-none bg-transparent p-0"
          >
            <CloseIcon size={22} strokeWidth={1.4} />
          </button>
        </div>

        <div className="flex-[1_1_auto] overflow-y-auto px-6">
          {lines.length === 0 ? (
            <>
              <div className="flex flex-col gap-2 pt-9 pb-7 text-center">
                <p className="m-0 text-[20px] font-extrabold uppercase">Your bag is empty</p>
                <p className="m-0 text-[14px] text-muted">Start with a favourite from the collections.</p>
              </div>
              <p className={label}>Shop by category</p>
              <div className="grid grid-cols-2 gap-3 pt-[14px] pb-[30px]">
                {categories.map((c) => (
                  <Link key={c.href} href={c.href} onClick={close} className="flex flex-col gap-2 text-ink">
                    <span className="relative block aspect-square w-full bg-placeholder">
                      <Image src={tileImage[c.name]} alt={c.name} fill sizes="200px" className="object-cover" />
                    </span>
                    <span className="text-[14px]">{c.name}</span>
                  </Link>
                ))}
              </div>
              {suggestNew.length > 0 && (
                <>
                  <p className={label}>New arrivals</p>
                  <SuggestList items={suggestNew} onAdd={(p) => add(lineFor(p)!)} onChoose={close} />
                </>
              )}
            </>
          ) : (
            <>
              <FreeDeliveryBar subtotal={subtotal} className="mt-5" />
              {lines.map((l) => (
                <div key={l.variantId} className="flex gap-4 border-b border-line py-5">
                  <Thumb src={l.image} alt={l.name} w={88} h={110} />
                  <div className="flex min-w-0 flex-[1_1_auto] flex-col gap-[6px]">
                    <div className="flex justify-between gap-3">
                      <p className="m-0 text-[15px]">{l.name}</p>
                      <p className="m-0 text-[15px] font-medium whitespace-nowrap tabular-nums">{formatPKR(l.price)}</p>
                    </div>
                    {l.colour && <p className="m-0 text-[13px] text-muted">{l.colour}</p>}
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <QtyButton label={`One less ${l.name}`} onClick={() => setQty(l.variantId, l.qty - 1)} d="M5 12h14" />
                        <span className="min-w-[18px] text-center text-[15px] tabular-nums" aria-live="polite">
                          {l.qty}
                        </span>
                        <QtyButton
                          label={`One more ${l.name}`}
                          onClick={() => setQty(l.variantId, l.qty + 1)}
                          d="M12 5v14M5 12h14"
                          disabled={l.qty >= l.max}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(l.variantId)}
                        aria-label={`Remove ${l.name}`}
                        title="Remove"
                        className="flex size-8 cursor-pointer items-center justify-center border border-ink bg-paper p-0 text-ink transition-colors hover:bg-ink hover:text-paper"
                      >
                        <TrashIcon size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>

        {lines.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-line px-6 pt-[18px] pb-[22px]">
            <div className="flex justify-between text-[14px]">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatPKR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-[14px]">
              <span>Delivery</span>
              <span className="tabular-nums">{delivery ? formatPKR(delivery) : "Free"}</span>
            </div>
            <DeliveryEstimate className="-mt-2 text-[13px] text-muted" />
            <div className="flex justify-between text-[16px] font-bold tracking-[0.04em] uppercase">
              <span>Total</span>
              <span className="tabular-nums">{formatPKR(subtotal + delivery)}</span>
            </div>
            <p className="m-0 text-[13px] text-muted">Pay cash when your bag arrives. Every order is confirmed on WhatsApp.</p>
            <Link href="/checkout" onClick={close} className={buttonClass("dark", "lg")}>
              Checkout · Cash on delivery
            </Link>
            {wa ? (
              <a href={wa} target="_blank" rel="noopener" className={buttonClass("outline", "lg")}>
                <BagWhatsAppIcon />
                Order on WhatsApp
              </a>
            ) : (
              <button type="button" disabled title="WhatsApp number not set yet: [YOUR WHATSAPP]" className={buttonClass("outline", "lg")}>
                <BagWhatsAppIcon />
                Order on WhatsApp
              </button>
            )}
          </div>
        )}
      </div>
    </>
  );
}

/** A bag with colours is not added from here: "Choose" opens its page so a colour is picked first. */
function SuggestList({ items, onAdd, onChoose }: { items: Product[]; onAdd: (p: Product) => void; onChoose: () => void }) {
  return (
    <div className="pt-1 pb-6">
      {items.map((p) => (
        <div key={p.slug} className="flex items-center gap-[14px] border-b border-line py-3">
          <Thumb src={p.images[0] ?? null} alt={p.name} w={64} h={80} />
          <div className="flex min-w-0 flex-[1_1_auto] flex-col gap-[6px]">
            <p className="m-0 text-[15px]">{p.name}</p>
            <p className="m-0 text-[14px] font-medium tabular-nums">{p.price}</p>
          </div>
          {needsColour(p) ? (
            <Link href={`/products/${p.slug}`} onClick={onChoose} aria-label={`Choose a colour for ${p.name}`} className={buttonClass("dark", "add")}>
              Choose
            </Link>
          ) : (
            <button type="button" onClick={() => onAdd(p)} aria-label={`Add ${p.name}`} className={buttonClass("dark", "add")}>
              Add
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

function Thumb({ src, alt, w, h }: { src: string | null | undefined; alt: string; w: number; h: number }) {
  return (
    <span className="relative block flex-none bg-placeholder" style={{ width: w, height: h }}>
      {src && <Image src={src} alt={alt} fill sizes={`${w}px`} className="object-cover" />}
    </span>
  );
}

function QtyButton({ label, onClick, d, disabled }: { label: string; onClick: () => void; d: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      disabled={disabled}
      className="flex size-8 cursor-pointer items-center justify-center border-none bg-transparent p-0 text-ink disabled:cursor-not-allowed disabled:opacity-30"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
        <path d={d} />
      </svg>
    </button>
  );
}

/** The bag drawer's own WhatsApp glyph (slightly different from the header one in the design). */
function BagWhatsAppIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.3z" />
      <path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1.2-1.6-2.2-1-1 .9a5 5 0 0 1-2.8-2.8l.9-1-1-2.2z" />
    </svg>
  );
}
