"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/bag/BagProvider";
import { flyToBag, flyToFavourites } from "@/components/bag/flyToBag";
import { useFavourite } from "@/lib/favourites";
import { coverIndex, galleryFor, photoStack, isDiscountTag, lineFor, needsColour, sellable, type Product } from "@/lib/products";
import { ColourRow } from "./ColourRow";
import { PhotoCarousel } from "./PhotoCarousel";
import { CloseIcon, HeartIcon } from "@/components/ui/icons";
import { chip } from "@/components/ui/styles";

/** `colour` is the colour already picked on the card, if any; otherwise nothing is chosen. */
type Ctx = { open: (p: Product, trigger: HTMLElement, colour?: number | null) => void };
const QuickViewContext = createContext<Ctx | null>(null);

export function useQuickView() {
  const ctx = useContext(QuickViewContext);
  if (!ctx) throw new Error("useQuickView must be used inside <QuickViewProvider>");
  return ctx;
}

export function QuickViewProvider({ children }: { children: React.ReactNode }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [startColour, setStartColour] = useState<number | null>(null);
  const trigger = useRef<HTMLElement | null>(null);

  const open = useCallback((p: Product, el: HTMLElement, colour: number | null = null) => {
    trigger.current = el;
    setStartColour(colour);
    setProduct(p);
  }, []);

  const close = useCallback(() => {
    setProduct(null);
    // Return focus to the plus that opened the sheet.
    requestAnimationFrame(() => trigger.current?.focus());
  }, []);

  const value = useMemo(() => ({ open }), [open]);
  return (
    <QuickViewContext.Provider value={value}>
      {children}
      {product && <QuickViewSheet key={product.slug} product={product} startColour={startColour} onClose={close} />}
    </QuickViewContext.Provider>
  );
}

const FOCUSABLE = 'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

function QuickViewSheet({ product: p, startColour, onClose }: { product: Product; startColour: number | null; onClose: () => void }) {
  // Nothing is chosen at first (owner's rule), unless a colour was already picked on the card.
  const multi = needsColour(p);
  const [colour, setColour] = useState<number | null>(multi ? startColour : 0);
  const [warn, setWarn] = useState(false);
  // Always opens on the first photo (owner's request), even when a colour was picked on the card.
  const [img, setImg] = useState(0);
  const router = useRouter();
  const href = `/products/${p.slug}`;
  // Tapping the photo opens the bag's own page (owner's request).
  const openPage = () => {
    onClose();
    router.push(href);
  };
  const colourRow = useRef<HTMLDivElement>(null);
  const [fav, toggleFav] = useFavourite(p.slug);
  // Hearting: the photo flies into the heart in the header (owner's request). Nothing opens.
  const heart = () => {
    if (!fav) flyToFavourites(photoBox.current?.getBoundingClientRect(), photos[k]?.src);
    toggleFav();
  };
  const { add } = useCart();
  const sheet = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const photoBox = useRef<HTMLDivElement>(null);

  const photos = galleryFor(p, colour);
  const k = Math.min(img, photos.length - 1);
  const col = colour === null ? undefined : p.colours[colour];
  // Dark heart with a white glow (the home design's quick view): visible on any photo, and on the
  // light grey sides when a short window shows the whole bag.
  const tone = "text-ink";
  const titleId = `qv-title-${p.slug}`;


  // Lock page scroll, start focus inside, close on Esc and keep Tab inside the sheet.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !sheet.current) return;
      const items = Array.from(sheet.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      } else if (!sheet.current.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  // Sold out or still [PRICE]: the button is disabled (SPEC.md section 9).
  const line = lineFor(p, colour);
  const buyable = sellable(p);
  const pick = (j: number) => {
    setColour(j);
    setWarn(false);
    const at = coverIndex(p, j);
    if (at >= 0) setImg(at); // instant: every photo is already loaded
  };
  // No colour picked yet: show the colour row and say so.
  const askColour = () => {
    if (!multi || colour !== null || !buyable) return;
    setWarn(true);
    colourRow.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  const buyNow = () => {
    if (!line) return askColour();
    add(line, { open: false });
    onClose();
    router.push("/checkout");
  };
  const addToBag = () => {
    if (!line) return askColour();
    const from = photoBox.current?.getBoundingClientRect();
    onClose();
    // The photo slides into the bag icon, then the bag opens.
    flyToBag(from, line.image).then(() => add(line));
  };

  return (
    <>
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 z-[60] bg-[rgba(14,14,14,0.45)] animate-[fade-in_.25s_ease]"
      />
      {/* Phone: bottom sheet that slides up. Desktop: centred dialog that pops in, no grab handle. */}
      <div
        ref={sheet}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="fixed bottom-0 left-1/2 z-[61] max-h-[92dvh] w-[min(560px,100%)] [transform:translateX(-50%)] flex flex-col overflow-hidden rounded-t-[14px] bg-paper text-ink animate-[sheet-up_.35s_cubic-bezier(.2,.8,.2,1)] desk:top-1/2 desk:bottom-auto desk:max-h-[88dvh] desk:[transform:translate(-50%,-50%)] desk:rounded-none desk:animate-[pop-in_.3s_cubic-bezier(.2,.8,.2,1)]"
      >
          <div className="flex flex-none justify-center pt-[10px] pb-1 desk:hidden">
            <span className="h-1 w-10 rounded-[2px] bg-[#D6D3CD]" />
          </div>
          {/* Owner's layout (25 Dec): the photo slides on top, then the name, price and colours; the buttons stay at the
              bottom, all in view without scrolling. The photo is full size when there is room; on a short screen only
              the photo gets smaller. Tapping the photo or the name opens the product page. */}
          <div
            ref={photoBox}
            className="relative min-h-[160px] w-full flex-[0_1_auto]"
            // Full size: a 4:5 slide 88% of the sheet's width, so 1.1 x the width tall.
            style={{ height: "calc(min(560px, 100vw) * 1.1)" }}
          >
            <PhotoCarousel
              photos={photos}
              index={k}
              onIndex={setImg}
              alt={`${p.name}${col ? `, ${col.name}` : ""}`}
              sizes="(max-width: 560px) 88vw, 493px"
              extra={photoStack(p)}
              fill
              label={p.name}
              onOpen={openPage}
            />
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-white/55">
              <span
                className="absolute inset-y-0 bg-ink transition-[left] duration-300 ease-[ease]"
                style={{ left: `${(100 * k) / photos.length}%`, width: `${100 / photos.length}%` }}
              />
            </div>
            {p.tags.length > 0 && (
              <div className="pointer-events-none absolute top-3 left-3 flex gap-[6px]">
                {p.tags.map((t) => (
                  <span key={t} className={`${chip} ${isDiscountTag(t) ? "text-sale" : "text-ink"}`}>
                    {t}
                  </span>
                ))}
              </div>
            )}
            <button
              ref={closeBtn}
              type="button"
              onClick={onClose}
              aria-label="Close quick view"
              className="absolute top-2 right-2 z-[3] flex size-10 cursor-pointer items-center justify-center rounded-full border-none bg-white/80 p-0 text-ink backdrop-blur-[4px]"
            >
              <CloseIcon size={20} strokeWidth={1.4} />
            </button>
            <button
              type="button"
              onClick={heart}
              aria-label={fav ? `Remove ${p.name} from favourites` : `Add ${p.name} to favourites`}
              aria-pressed={fav}
              className={`absolute top-[52px] right-2 z-[3] flex size-10 cursor-pointer items-center justify-center border-none bg-transparent p-0 ${tone}`}
            >
              <HeartIcon size={22} filled={fav} className="drop-shadow-[0_0_1.5px_rgba(255,255,255,0.95)]" />
            </button>
          </div>

          <div className="flex-none px-5 pt-3">
            {/* The bag's name, and the picked colour on the right of it (owner's request). */}
            <div className="flex items-baseline justify-between gap-3">
              <h2 id={titleId} className="m-0 min-w-0 text-[18px] font-medium leading-[1.3]">
                <Link href={href} onClick={onClose} className="text-ink no-underline">
                  {p.name}
                </Link>
              </h2>
              {p.colours.length > 0 && (
                <span className={`flex-none text-right text-[14px] ${col ? "text-ink" : "text-muted"}`}>{col ? col.name : "Choose a colour"}</span>
              )}
            </div>
            <p className="m-0 mt-1 text-[18px] font-medium tabular-nums">
              {p.price}
              {p.compareAt && <span className="ml-2 text-[14px] font-normal text-strike line-through">{p.compareAt}</span>}
            </p>
            {p.colours.length > 0 && (
              <div className="pt-3">
                <ColourRow compact size={22} productName={p.name} colours={p.colours} selected={colour} onPick={pick} warn={warn} rowRef={colourRow} />
              </div>
            )}
          </div>

          {/* Bottom: Add to bag and Buy it now always in view. */}
          <div className="mt-auto flex flex-none flex-col gap-2 border-t border-solid border-[#E6E3DC] px-5 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={addToBag}
                disabled={!buyable}
                className="h-12 min-w-0 flex-1 cursor-pointer border-none bg-ink text-[15px] font-bold text-paper disabled:cursor-not-allowed disabled:opacity-40"
              >
                {p.soldOut ? "Sold out" : "Add to bag"}
              </button>
              {!p.soldOut && (
                <button
                  type="button"
                  onClick={buyNow}
                  disabled={!buyable}
                  className="h-12 min-w-0 flex-1 cursor-pointer border border-solid border-ink bg-transparent text-[15px] font-bold text-ink disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Buy it now
                </button>
              )}
            </div>
            <p className="m-0 text-center text-[12px] text-muted">Pay on delivery · Every order confirmed on WhatsApp</p>
          </div>
      </div>
    </>
  );
}
