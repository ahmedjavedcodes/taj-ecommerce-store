"use client";
import Image from "next/image";
import Link from "next/link";
import { useBag } from "@/components/bag/BagProvider";
import { useFavourites } from "@/lib/favourites";
import { FreeDeliveryBar } from "@/components/bag/FreeDeliveryBar";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  BagIcon,
  CloseIcon,
  HeartIcon,
  SearchIcon,
  WhatsAppIcon,
} from "@/components/ui/icons";
import { categories, social } from "@/lib/nav";

const FOCUSABLE =
  'button:not([disabled]), [href], input, [tabindex]:not([tabindex="-1"])';

/** A bag photo beside each category (owner's request), the same product shots as the home page category tiles. */
const thumbs: Record<string, string> = {
  "/collections/fancy-clutches": "/images/tile-clutches-product.jpg",
  "/collections/cross-body": "/images/tile-crossbody-product.jpg",
  "/collections/premium-bags": "/images/menu-premium-kelly.jpg", // the Chanel Kelly flat lay (owner's pick)
  "/collections/totes": "/images/tile-totes-product.jpg",
};

const more = [
  { name: "New Arrivals", href: "/#new" },
  { name: "Crystal Clutches", href: "/#crystal" },
  { name: "The Lookbook", href: "/#lookbook" },
  { name: "How to Order", href: "/#trust" },
  { name: "Delivery & Returns", href: "/returns" },
];

/** Full-screen text menu on ivory, for phones. Slides in from the left (like the bag from the right) and back out. */
export function MobileMenu({
  onClose,
  onBag,
  bagCount,
  whatsappHref,
}: {
  onClose: () => void;
  onBag: () => void;
  bagCount: number;
  whatsappHref: string;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const { subtotal } = useBag();
  const favCount = useFavourites().slugs.length;
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [leaving, setLeaving] = useState(false);
  // X and Esc slide the menu back out before it closes; links close at once (the page changes anyway).
  const close = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return onClose();
    setLeaving(true);
    window.setTimeout(onClose, 260);
  }, [onClose]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close();
      if (e.key !== "Tab" || !panel.current) return;
      const items = Array.from(
        panel.current.querySelectorAll<HTMLElement>(FOCUSABLE),
      );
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
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [close]);

  const iconBtn =
    "flex size-11 cursor-pointer items-center justify-center border-none bg-transparent p-0 text-ink";

  return (
    <>
      <div
        aria-hidden="true"
        onClick={close}
        className={`fixed inset-0 z-[49] bg-[rgba(14,14,14,0.45)] ${leaving ? "animate-[fade-out_.26s_ease_forwards]" : "animate-[fade-in_.25s_ease]"}`}
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className={`fixed inset-0 z-50 overflow-y-auto bg-paper text-ink ${
          leaving
            ? "animate-[menu-out_.26s_cubic-bezier(.4,0,.6,1)_forwards]"
            : "animate-[menu-in_.35s_cubic-bezier(.2,.8,.2,1)]"
        }`}
      >
        <div className="grid grid-cols-[1fr_auto_1fr] items-center px-3 py-[10px]">
          <div>
            <button
              ref={closeBtn}
              type="button"
              onClick={close}
              aria-label="Close menu"
              className={iconBtn}
            >
              <CloseIcon size={22} strokeWidth={1.4} />
            </button>
          </div>
          <Link
            href="/"
            onClick={onClose}
            aria-label="TAJ home"
            className="text-[30px] leading-none font-bold text-ink"
          >
            TAJ
          </Link>
          <div className="flex items-center justify-end gap-1">
            {/* Favourites beside the bag (owner's request), with how many bags are saved. */}
            <Link
              href="/favourites"
              onClick={onClose}
              aria-label={favCount ? `Favourites, ${favCount} ${favCount === 1 ? "bag" : "bags"}` : "Favourites"}
              className={`relative ${iconBtn}`}
            >
              <HeartIcon size={22} strokeWidth={1.4} filled={favCount > 0} />
              {favCount > 0 && (
                <span className="absolute right-[2px] bottom-[6px] flex h-[18px] min-w-[18px] items-center justify-center rounded-[9px] bg-ink text-[11px] text-paper">
                  {favCount}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={onBag}
              aria-label={`Bag, ${bagCount} items`}
              className={`relative ${iconBtn}`}
            >
              <BagIcon size={22} strokeWidth={1.4} />
              {bagCount > 0 && (
                <span className="absolute right-[2px] bottom-[6px] flex h-[18px] min-w-[18px] items-center justify-center rounded-[9px] bg-ink text-[11px] text-paper">
                  {bagCount}
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="px-5 pt-[6px]">
          <Link
            href="/collections/all"
            onClick={onClose}
            className="flex h-[46px] items-center gap-[10px] rounded-[23px] border border-line-2 bg-paper px-[18px] text-[14px] text-muted-2"
          >
            <SearchIcon size={18} strokeWidth={1.5} />
            <span>Search bags</span>
          </Link>
          {/* The free-delivery truck and progress, as in the bag (owner's request). */}
          <FreeDeliveryBar subtotal={subtotal} className="mt-4" />
        </div>

        <p className="mx-5 mt-[34px] mb-1 text-[12px] font-semibold tracking-[0.18em] text-muted-2 uppercase">
          Shop by category
        </p>
        <div className="flex flex-col px-5">
          {categories.map((c) => (
            <Link
              key={c.href}
              href={c.href}
              onClick={onClose}
              className="flex items-center gap-4 border-b border-line py-3 text-[22px] font-medium tracking-[-0.01em] text-ink"
            >
              {thumbs[c.href] && (
                <span className="relative h-[70px] w-14 flex-none overflow-hidden bg-[#F5F4F2]">
                  <Image src={thumbs[c.href]} alt="" fill sizes="56px" className="object-cover" />
                </span>
              )}
              <span className="flex-1">{c.name}</span>
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-muted-2"
              >
                <path d="M3 12h18M15 6l6 6-6 6" />
              </svg>
            </Link>
          ))}
        </div>

        <div className="flex flex-col px-5 pt-[30px] pb-2">
          {more.map((l) => (
            <Link
              key={l.name}
              href={l.href}
              onClick={onClose}
              className="flex items-center justify-between border-b border-line py-[17px] text-[16px] font-normal text-ink"
            >
              {l.name}
              <span
                aria-hidden="true"
                className="text-[18px] font-light text-muted-2"
              >
                +
              </span>
            </Link>
          ))}
        </div>

        <div className="flex flex-col gap-[14px] px-5 pt-[18px] pb-6">
          <p className="m-0 text-center text-[13px] leading-[1.6] text-muted-2">
            Pay on delivery · Every order personally confirmed
          </p>
          <p className="m-0 flex justify-center gap-6 text-[13px] tracking-[0.12em] uppercase">
            <a href={social.instagram} className="text-ink">
              Instagram
            </a>
            <a href={social.tiktok} className="text-ink">
              TikTok
            </a>
          </p>
        </div>

        {/* Always at the bottom of the screen while the menu scrolls (owner's request). */}
        <div className="sticky bottom-0 z-10 border-t border-line bg-paper px-5 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]">
          <a
            href={whatsappHref}
            onClick={onClose}
            className="flex h-[50px] items-center justify-center gap-[10px] bg-ink text-[15px] font-semibold text-paper"
          >
            <WhatsAppIcon size={18} />
            Chat with us on WhatsApp
          </a>
        </div>
      </div>
    </>
  );
}
