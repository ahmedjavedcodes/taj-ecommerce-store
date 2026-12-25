"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useCart } from "@/components/bag/BagProvider";
import { flyToBag } from "@/components/bag/flyToBag";
import { useFavourite } from "@/lib/favourites";
import { coverIndex, galleryFor, isDiscountTag, lineFor, needsColour, sellable, type Product } from "@/lib/products";
import { ColourRow } from "./ColourRow";
import { PhotoStack } from "./PhotoStack";
import { CloseIcon, HeartIcon } from "@/components/ui/icons";
import { PhotoSlot } from "@/components/ui/PhotoSlot";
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
  const [img, setImg] = useState(() => (multi && startColour !== null ? Math.max(0, coverIndex(p, startColour)) : 0));
  const colourRow = useRef<HTMLDivElement>(null);
  const [fav, toggleFav] = useFavourite(p.slug);
  const { add } = useCart();
  const sheet = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const photoBox = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  const photos = galleryFor(p);
  const k = Math.min(img, photos.length - 1);
  const col = colour === null ? undefined : p.colours[colour];
  // Dark heart with a white glow (the home design's quick view): visible on any photo, and on the
  // light grey sides when a short window shows the whole bag.
  const tone = "text-ink";
  const titleId = `qv-title-${p.slug}`;

  const go = (n: number) => setImg((n + photos.length) % photos.length);

  // Keep the selected thumbnail in view when the big photo is swiped or tapped.
  const thumbRow = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = thumbRow.current;
    const t = row?.querySelector<HTMLElement>(`[data-thumb="${k}"]`);
    if (!row || !t) return;
    const left = t.offsetLeft - row.offsetLeft;
    if (left < row.scrollLeft + 20 || left + t.offsetWidth > row.scrollLeft + row.clientWidth - 20) {
      row.scrollTo({ left: left - (row.clientWidth - t.offsetWidth) / 2, behavior: "smooth" });
    }
  }, [k]);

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
  const addToBag = () => {
    if (!line) {
      // No colour picked yet: show the colour row and say so.
      if (multi && colour === null && buyable) {
        setWarn(true);
        colourRow.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }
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
          <div className="flex flex-none items-center justify-between gap-3 pt-1 pr-3 pb-[10px] pl-5">
            <h2 id={titleId} className="m-0 text-[18px] font-medium leading-[1.3]">
              {p.name}
            </h2>
            <button
              ref={closeBtn}
              type="button"
              onClick={onClose}
              aria-label="Close quick view"
              className="flex size-11 flex-none cursor-pointer items-center justify-center border-none bg-transparent p-0"
            >
              <CloseIcon size={22} strokeWidth={1.4} />
            </button>
          </div>

          {/* The photo is 4:5 when there is room; on a short window it shrinks so the whole quick view fits without scrolling. */}
          <div ref={photoBox} className="qv-photo relative aspect-[4/5] min-h-[120px] w-full flex-[0_1_auto]">
            <button
              type="button"
              aria-label={`Next photo, ${k + 1} of ${photos.length}`}
              onClick={() => {
                if (swipe.current?.moved) return;
                go(k + 1);
              }}
              onPointerDown={(e) => {
                swipe.current = e.pointerType === "touch" ? { x: e.clientX, y: e.clientY, moved: false } : null;
              }}
              onPointerUp={(e) => {
                const s = swipe.current;
                if (!s) return;
                const dx = e.clientX - s.x;
                if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - s.y)) {
                  s.moved = true;
                  go(dx < 0 ? k + 1 : k - 1);
                }
              }}
              className="absolute inset-0 block h-full w-full cursor-pointer touch-pan-y border-none bg-placeholder-2 p-0"
            >
              <PhotoStack photos={photos} index={k} alt={`${p.name}${col ? `, ${col.name}` : ""}`} sizes="(max-width: 560px) 100vw, 560px" />
            </button>
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] bg-white/55">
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
              type="button"
              onClick={toggleFav}
              aria-label={fav ? `Remove ${p.name} from favourites` : `Add ${p.name} to favourites`}
              aria-pressed={fav}
              className={`absolute top-[6px] right-[6px] flex size-11 cursor-pointer items-center justify-center border-none bg-transparent p-0 ${tone}`}
            >
              <HeartIcon size={22} filled={fav} className="drop-shadow-[0_0_1.5px_rgba(255,255,255,0.95)]" />
            </button>
          </div>

          <div className="flex flex-none flex-col gap-5 px-5 pt-4 pb-6 [@media(max-height:700px)]:gap-4 [@media(max-height:700px)]:pt-3 [@media(max-height:700px)]:pb-4">
            {/* More photos than fit across a phone: the row swipes sideways (no scrollbar), edge to edge,
                with room for the selected photo's outline. */}
            <div ref={thumbRow} className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto overscroll-x-contain px-5 py-[3px]">
              {photos.map((ph, j) => (
                <button
                  key={`t-${j}`}
                  data-thumb={j}
                  type="button"
                  onClick={() => setImg(j)}
                  aria-label={`Photo ${j + 1}`}
                  aria-current={j === k}
                  className="relative h-20 w-16 flex-none cursor-pointer border-none bg-placeholder-2 p-0 outline-offset-2"
                  style={{ outline: j === k ? "1px solid var(--ink)" : "1px solid transparent" }}
                >
                  {ph.src ? (
                    <Image src={ph.src} alt="" fill sizes="64px" className="bg-[#F5F4F2] object-contain" />
                  ) : (
                    <PhotoSlot label={ph.label} className="h-full w-full" />
                  )}
                </button>
              ))}
            </div>

            {multi && <ColourRow colours={p.colours} selected={colour} onPick={pick} warn={warn} rowRef={colourRow} />}

            <p className="m-0 text-[20px] font-medium tabular-nums">
              {p.price}
              {p.compareAt && (
                <>
                  {" "}
                  <span className="ml-[6px] text-[16px] text-strike line-through">{p.compareAt}</span>
                </>
              )}
            </p>
            <button
              type="button"
              onClick={addToBag}
              disabled={!buyable}
              className="h-[54px] cursor-pointer border-none bg-ink text-[16px] font-bold text-paper disabled:cursor-not-allowed disabled:opacity-40"
            >
              {p.soldOut ? "Sold out" : "Add to bag"}
            </button>
            <p className="m-0 -mt-2 text-center text-[13px] text-muted">Pay on delivery · Every order confirmed on WhatsApp</p>
          </div>
      </div>
    </>
  );
}
