"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState, ViewTransition } from "react";
import { useFavourite } from "@/lib/favourites";
import { lineFor, type Product } from "@/lib/products";
import { useBag } from "@/components/bag/BagProvider";
import { flyToBag } from "@/components/bag/flyToBag";
import { chipBox, TagRow } from "@/components/ui/Chip";
import { BagIcon, HeartIcon, PlusIcon } from "@/components/ui/icons";
import { titleCase } from "@/components/ui/PhotoSlot";
import { useQuickView } from "./QuickView";

const glow = "drop-shadow-[0_0_1.5px_rgba(255,255,255,0.95)]";

/** Previous / next photo arrows: desktop with a mouse only, shown while the card is hovered or focused. */
const photoArrow =
  "absolute top-1/2 z-[2] flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center border-none bg-white/70 p-0 text-ink opacity-0 backdrop-blur-[4px] transition-opacity duration-200 pointer-events-none hover-desk:group-hover/card:pointer-events-auto hover-desk:group-hover/card:opacity-100 focus-visible:pointer-events-auto focus-visible:opacity-100";

/** How far a finger or mouse has to move sideways, in px, to count as a swipe on the photo. */
const SWIPE = 40;

/**
 * Product card (SPEC.md 6.3): 4:5 photo; tag chips top-left and the heart top-right on one row;
 * the quick-view plus in a frosted square bottom-right, and a quick add-to-bag in the same square
 * bottom-left (owner's request). Under the photo: name, price with the
 * compare-at struck through, then the colour row (only for more than one colour).
 * The photo and the name open the product page.
 */
export function ProductCard({ product: p, variant = "row" }: { product: Product; variant?: "row" | "grid" }) {
  const grid = variant === "grid";
  const [fav, toggleFav] = useFavourite(p.slug);
  const { add } = useBag();
  // The photo on show and the colour picked. Swiping or the arrows change the photo; tapping a colour jumps to its photo.
  // `rest` is the photo the card settles on; while a mouse is over the photo, `hover` (the next photo) takes over.
  const [rest, setRest] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const [colour, setColour] = useState(0);
  const photoCount = p.images.length;
  const shown = hover ?? rest;
  const go = (step: number) => setRest((i) => (i + step + photoCount) % photoCount);
  const pick = (index: number) => {
    setColour(index);
    const at = p.colours[index].cover ? p.images.indexOf(p.colours[index].cover) : -1;
    if (at >= 0) setRest(at); // a colour with no photo of its own keeps the current photo
    setHover(null);
  };
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  // Quick add (owner's request): the picked colour, straight into the bag. Null when sold out or [PRICE].
  const line = lineFor(p, colour);
  const { open } = useQuickView();
  const href = `/products/${p.slug}`;
  const label = titleCase(p.name);
  // The category grid design draws the heart dark on every card and shows only the first tag.
  const light = !grid && p.iconTone === "light";

  return (
    <article data-reveal={grid ? true : undefined} className={`group/card ${grid ? "flex min-w-0 flex-col" : "flex flex-[0_0_clamp(230px,24%,360px)] snap-start flex-col"}`}>
      <div className="relative">
        <Link
          href={href}
          tabIndex={-1}
          aria-hidden="true"
          draggable={false}
          // pan-y: a sideways drag on the photo flips photos instead of scrolling the row (the row still scrolls from the text below).
          className="block touch-pan-y overflow-hidden"
          onPointerDown={(e) => {
            swipe.current = { x: e.clientX, y: e.clientY };
            swiped.current = false;
          }}
          onPointerUp={(e) => {
            const s = swipe.current;
            swipe.current = null;
            if (!s || photoCount < 2) return;
            const dx = e.clientX - s.x;
            if (Math.abs(dx) >= SWIPE && Math.abs(dx) > Math.abs(e.clientY - s.y) * 1.2) {
              swiped.current = true;
              go(dx < 0 ? 1 : -1);
            }
          }}
          onPointerCancel={() => (swipe.current = null)}
          // Mouse only: hovering the photo swaps to the next photo (one photo, no sliding); leaving puts it back.
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse" && photoCount > 1) setHover((rest + 1) % photoCount);
          }}
          onPointerLeave={() => setHover(null)}
          // A swipe must not also open the product page.
          onClickCapture={(e) => {
            if (swiped.current) {
              e.preventDefault();
              swiped.current = false;
            }
          }}
        >
          {/* Same name as the product page photo, so the photo glides from the card into the page. */}
          <ViewTransition name={`photo-${p.slug}`}>
            {p.images[0] ? (
              <div className="relative aspect-[4/5] w-full bg-placeholder-2">
                {/* All the photos (at most 6) are stacked; the one on show is opaque. */}
                {p.images.map((src, i) => (
                  <Image
                    key={src}
                    src={src}
                    alt={i === shown ? label : ""}
                    fill
                    draggable={false}
                    sizes={grid ? "(max-width: 700px) 50vw, 25vw" : "(max-width: 700px) 230px, (max-width: 1500px) 24vw, 360px"}
                    className={`select-none object-cover transition-[scale,opacity] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] group-hover/card:scale-[1.03] ${
                      i === shown ? "opacity-100" : "opacity-0"
                    }`}
                  />
                ))}
              </div>
            ) : (
              <div className="flex aspect-[4/5] w-full items-center justify-center bg-placeholder text-[12px] text-muted">
                {label}
              </div>
            )}
          </ViewTransition>
        </Link>

        <TagRow tags={grid ? p.tags.slice(0, 1) : p.tags} />

        {photoCount > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label={`${label}: previous photo`} className={`${photoArrow} left-2`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </button>
            <button type="button" onClick={() => go(1)} aria-label={`${label}: next photo`} className={`${photoArrow} right-2`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>
            {/* Progress along the photos: a thin black line on a pale track at the photo's foot. No numbers. */}
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[2px] bg-white/60">
              <span
                className="block h-full bg-ink transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)]"
                style={{ width: `${100 / photoCount}%`, transform: `translateX(${shown * 100}%)` }}
              />
            </span>
          </>
        )}

        <button
          type="button"
          onClick={(e) => {
            if (!line) return;
            const photo = e.currentTarget.parentElement?.getBoundingClientRect();
            flyToBag(photo, line.image).then(() => add(line));
          }}
          aria-disabled={!line}
          aria-label={line ? `Add ${p.name} to bag` : p.soldOut ? `${p.name} is sold out` : `${p.name}: price coming soon`}
          title={line ? "Add to bag" : p.soldOut ? "Sold out" : "Price coming soon"}
          className={`${chipBox} absolute bottom-3 left-3 z-[2] flex w-[26px] items-center justify-center border-none p-0 text-ink ${
            line ? "cursor-pointer" : "cursor-not-allowed opacity-40"
          }`}
        >
          <BagIcon size={15} strokeWidth={1.5} />
        </button>
        <button
          type="button"
          onClick={(e) => open(p, e.currentTarget)}
          aria-label={`Quick view ${p.name}`}
          aria-haspopup="dialog"
          className={`${chipBox} absolute right-3 bottom-3 z-[2] flex w-[26px] cursor-pointer items-center justify-center border-none p-0 text-ink`}
        >
          <PlusIcon size={15} strokeWidth={1.5} />
        </button>
        <button
          type="button"
          onClick={toggleFav}
          aria-label={fav ? `Remove ${label} from favourites` : `Add ${label} to favourites`}
          aria-pressed={fav}
          className={`absolute top-3 right-3 z-[2] flex size-[26px] cursor-pointer items-center justify-center border-none bg-transparent p-0 ${light ? "text-paper" : "text-ink"}`}
        >
          <HeartIcon size={21} strokeWidth={1.3} filled={fav} className={light ? "" : glow} />
        </button>
      </div>

      <div className={grid ? "flex flex-col gap-[14px] px-[2px] pt-4" : "flex grow flex-col gap-6 bg-paper px-[2px] pt-[18px] pb-[26px]"}>
        <h3 className={grid ? "m-0 text-[16px] font-normal phone:text-[14px]" : "m-0 text-[17px] leading-[1.35] font-normal phone:text-[16px]"}>
          <Link href={href} className="text-ink hover:text-hover">
            {p.name}
          </Link>
        </h3>
        <p className={`m-0 text-[17px] font-medium tabular-nums ${grid ? "phone:text-[15px]" : ""}`}>
          {p.price}
          {p.compareAt && (
            <>
              {" "}
              <span className={grid ? "ml-1 text-[14px] font-normal text-strike line-through" : "ml-[6px] text-strike line-through"}>{p.compareAt}</span>
            </>
          )}
        </p>
        {p.colours.length > 1 && (
          <div
            aria-label={`Available in ${p.colours.length} colours`}
            className={grid ? "-mt-1 flex items-center justify-between gap-[10px]" : "-mt-[10px] flex items-center justify-between gap-3"}
          >
            <span className="overflow-hidden text-[13px] text-ellipsis whitespace-nowrap text-muted">{p.colours[colour].name}</span>
            <span className={`flex flex-shrink-0 items-center pr-[3px] ${grid ? "gap-[9px]" : "gap-[10px]"}`}>
              {p.colours.map((c, i) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => pick(i)}
                  title={c.name}
                  aria-label={c.name}
                  aria-pressed={i === colour}
                  // The ::before widens the tap area beyond the 14px dot without moving it.
                  className={`${grid ? "size-[13px]" : "size-[14px]"} relative cursor-pointer rounded-full border-none p-0 shadow-[inset_0_0_0_1px_rgba(14,14,14,0.18)] before:absolute before:-inset-[6px] before:content-['']`}
                  style={{ background: c.hex, ...(i === colour ? { outline: "1px solid var(--ink)", outlineOffset: 2 } : {}) }}
                />
              ))}
            </span>
          </div>
        )}
      </div>
    </article>
  );
}
