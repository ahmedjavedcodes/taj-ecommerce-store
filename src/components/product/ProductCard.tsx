"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, ViewTransition } from "react";
import { useMedia } from "@/lib/useMedia";
import { useFavourite } from "@/lib/favourites";
import { coverIndex, lineFor, needsColour, photoStack, sellable, slidesFor, type Product } from "@/lib/products";
import { useBag } from "@/components/bag/BagProvider";
import { flyToBag, flyToFavourites } from "@/components/bag/flyToBag";
import { chipBox, TagRow } from "@/components/ui/Chip";
import { BagIcon, HeartIcon, PlusIcon } from "@/components/ui/icons";
import { titleCase } from "@/components/ui/PhotoSlot";
import { swatchBackground } from "./ColourRow";
import { PhotoCarousel } from "./PhotoCarousel";
import { useQuickView } from "./QuickView";

const glow = "drop-shadow-[0_0_1.5px_rgba(255,255,255,0.95)]";

/** Previous / next photo arrows: on desktop while the card is hovered or focused; on phone always (owner's request). */
const photoArrow =
  "absolute top-1/2 z-[2] flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center border-none bg-white/50 p-0 text-ink opacity-0 backdrop-blur-[4px] transition-opacity duration-200 pointer-events-none hover-desk:group-hover/card:pointer-events-auto hover-desk:group-hover/card:opacity-100 focus-visible:pointer-events-auto focus-visible:opacity-100 phone:pointer-events-auto phone:size-7 phone:opacity-100";

/** How far a finger or mouse has to move sideways, in px, to count as a swipe on the photo. */
const SWIPE = 40;

/**
 * Product card (SPEC.md 6.3): 4:5 photo; tag chips top-left and the heart top-right on one row;
 * the quick-view plus in a frosted square bottom-right, and a quick add-to-bag in the same square
 * bottom-left (owner's request). Under the photo: name, price with the
 * compare-at struck through, then the colour row (only for more than one colour).
 * The photo and the name open the product page.
 */
export function ProductCard({ product: p, variant = "row", peek = false }: { product: Product; variant?: "row" | "grid"; peek?: boolean }) {
  const grid = variant === "grid";
  // One bag per row on a phone (owner's request): the photos slide sideways with the next one peeking in.
  const phone = useMedia("(max-width: 700px)");
  const slider = peek && phone && p.images.length > 1;
  const router = useRouter();
  const [fav, toggleFav] = useFavourite(p.slug);
  const { add } = useBag();
  // The photo on show and the colour picked. Swiping or the arrows change the photo; tapping a colour jumps to its photo.
  // `rest` is the photo the card settles on; while a mouse is over the photo, `hover` (the next photo) takes over.
  const [rest, setRest] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  // No colour is picked at first (owner's rule): the group photo shows and the label says "Choose a colour".
  const multi = needsColour(p);
  // A bag with colours: the quick add opens the quick view to pick one.
  const choose = multi && sellable(p);
  const [colour, setColour] = useState<number | null>(multi ? null : 0);
  const photoCount = p.images.length;
  const shown = hover ?? rest;
  // The photo on show: the slide, which on a bag with a colour slide shows the picked colour's photo.
  const shownSrc = slidesFor(p, colour)[shown];
  const go = (step: number) => setRest((i) => (i + step + photoCount) % photoCount);
  const pick = (index: number) => {
    setColour(index);
    const at = coverIndex(p, index);
    if (at >= 0) setRest(at); // instant: the photos are already loaded. A colour with no photo of its own keeps the current one.
    setHover(null);
  };
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  // Quick add (owner's request): a bag with one colour goes straight into the bag; a bag with colours opens the
  // quick view so a colour is picked first. The line is null when sold out, [PRICE] or no colour yet.
  const line = lineFor(p, colour);
  // The other photos load once the card is near the screen (or touched), so a colour tap swaps the photo at once.
  const [near, setNear] = useState(false);
  const card = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = card.current;
    if (!el || near || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setNear(true);
      },
      { rootMargin: "600px 600px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near]);
  // Once the visitor has looked (the mouse leaves the card, or the card scrolls off screen), it goes back to
  // the first photo (owner's request). The picked colour stays picked.
  useEffect(() => {
    const el = card.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        setRest(0);
        setHover(null);
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const { open } = useQuickView();
  const href = `/products/${p.slug}`;
  const label = titleCase(p.name);
  // The category grid design draws the heart dark on every card and shows only the first tag.
  const light = !grid && p.iconTone === "light";

  return (
    <article
      ref={card}
      onPointerEnter={() => setNear(true)}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") setRest(0);
      }} onTouchStart={() => setNear(true)} data-reveal={grid ? true : undefined} className={`group/card ${grid ? "flex min-w-0 flex-col" : "flex flex-[0_0_clamp(230px,24%,360px)] snap-start flex-col"}`}>
      <div className="relative">
        {slider ? (
          <PhotoCarousel
            photos={slidesFor(p, colour).map((src) => ({ src, label }))}
            index={rest}
            onIndex={setRest}
            alt={label}
            sizes="94vw"
            slideWidth="94%"
            extra={photoStack(p)}
            label={label}
            lazy
            onOpen={() => router.push(href)}
            // Same name as the product page photo, so the photo glides from the card into the page.
            first={(photo) => (
              <ViewTransition name={`photo-${p.slug}`}>
                <span className="absolute inset-0 block">{photo}</span>
              </ViewTransition>
            )}
          />
        ) : (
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
            // Mouse only: hovering the photo swaps to one other photo (no sliding); leaving puts it back.
            onPointerEnter={(e) => {
              // Owner's request: hover shows the bag's second photo (the woman wearing it on the new bags),
              // wherever it sits once a colour has moved its own photo to the front.
              if (e.pointerType !== "mouse" || photoCount < 2) return;
              const worn = slidesFor(p, colour).indexOf(p.images[1]);
              setHover(worn >= 0 && worn !== rest ? worn : (rest + 1) % photoCount);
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
                <div className="relative aspect-[4/5] w-full bg-[#F5F4F2]">
                  {/* The photos are stacked, the one on show opaque: a swap is instant. The first loads with the page,
                      the rest as soon as the card is near the screen. */}
                  {photoStack(p).map((src, i) =>
                    i === 0 || near ? (
                      <Image
                        key={src}
                        src={src}
                        alt={src === shownSrc ? label : ""}
                        fill
                        draggable={false}
                        {...(i === 0 ? {} : { loading: "eager" as const })}
                        sizes={grid ? "(max-width: 700px) 100vw, (max-width: 1400px) 34vw, 25vw" : "(max-width: 700px) 230px, (max-width: 1500px) 24vw, 360px"}
                        className={`select-none object-cover ${src === shownSrc ? "opacity-100" : "opacity-0"}`}
                      />
                    ) : null,
                  )}
                </div>
              ) : (
                <div className="flex aspect-[4/5] w-full items-center justify-center bg-placeholder text-[12px] text-muted">
                  {label}
                </div>
              )}
            </ViewTransition>
          </Link>
        )}

        <TagRow tags={grid ? p.tags.slice(0, 1) : p.tags} />

        {photoCount > 1 && (
          <>
            {!slider && (
            <>
            {rest > 0 && (
            <button type="button" onClick={() => go(-1)} aria-label={`${label}: previous photo`} className={`${photoArrow} left-2`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </button>
            )}
            <button type="button" onClick={() => go(1)} aria-label={`${label}: next photo`} className={`${photoArrow} right-2`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>
            </>
            )}
            {/* Progress along the photos: a thin black line on a pale track at the photo's foot. No numbers. */}
            <span aria-hidden="true" className={`pointer-events-none absolute bottom-0 left-0 z-[1] h-[2px] bg-white/60 ${slider ? "right-[6%]" : "right-0"}`}>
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
            if (choose) return open(p, e.currentTarget, colour);
            if (!line) return;
            const photo = e.currentTarget.parentElement?.getBoundingClientRect();
            flyToBag(photo, line.image).then(() => add(line));
          }}
          aria-disabled={!line && !choose}
          aria-label={
            choose
              ? `Choose a colour for ${p.name}`
              : line
                ? `Add ${p.name} to bag`
                : p.soldOut
                  ? `${p.name} is sold out`
                  : `${p.name}: price coming soon`
          }
          title={choose ? "Choose a colour" : line ? "Add to bag" : p.soldOut ? "Sold out" : "Price coming soon"}
          className={`${chipBox} absolute bottom-3 left-3 z-[2] flex w-[26px] items-center justify-center border-none p-0 text-ink ${
            line || choose ? "cursor-pointer" : "cursor-not-allowed opacity-40"
          }`}
        >
          <BagIcon size={15} strokeWidth={1.5} />
        </button>
        <button
          type="button"
          onClick={(e) => open(p, e.currentTarget, colour)}
          aria-label={`Quick view ${p.name}`}
          aria-haspopup="dialog"
          className={`${chipBox} absolute bottom-3 z-[2] ${slider ? "right-[calc(6%+12px)]" : "right-3"} flex w-[26px] cursor-pointer items-center justify-center border-none p-0 text-ink`}
        >
          <PlusIcon size={15} strokeWidth={1.5} />
        </button>
        <button
          type="button"
          onClick={(e) => {
            // Hearting: the photo flies into the heart in the header (owner's request). Nothing opens.
            if (!fav) flyToFavourites(e.currentTarget.parentElement?.getBoundingClientRect(), shownSrc ?? p.images[0]);
            toggleFav();
          }}
          aria-label={fav ? `Remove ${label} from favourites` : `Add ${label} to favourites`}
          aria-pressed={fav}
          className={`absolute top-3 z-[2] flex size-[26px] ${slider ? "right-[calc(6%+12px)]" : "right-3"} cursor-pointer items-center justify-center border-none bg-transparent p-0 ${light ? "text-paper" : "text-ink"}`}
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
        {p.colours.length > 0 && (
          <div aria-label={p.colours.length > 1 ? `Available in ${p.colours.length} colours` : `Colour: ${p.colours[0].name}`} className="-mt-[10px] flex flex-col gap-[10px]">
            <span className="text-[13px] text-muted">{colour === null ? "Choose a colour" : p.colours[colour].name}</span>
            {/* The swatches sit on their own line under the name: 18px, 8px apart, wrapping when a bag has many. */}
            <span className="flex flex-wrap items-center gap-2 pl-[3px]">
              {p.colours.map((c, i) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => pick(i)}
                  title={c.name}
                  aria-label={c.name}
                  aria-pressed={i === colour}
                  // The ::before widens the tap area beyond the 18px dot without moving it.
                  className="relative box-border size-[18px] cursor-pointer rounded-full border border-solid border-[rgba(0,0,0,0.12)] p-0 before:absolute before:-inset-[3px] before:content-['']"
                  style={{ background: swatchBackground(c), ...(i === colour ? { outline: "1px solid var(--ink)", outlineOffset: 2 } : {}) }}
                />
              ))}
            </span>
          </div>
        )}
      </div>
    </article>
  );
}
