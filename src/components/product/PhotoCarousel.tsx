"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import type { GalleryItem } from "@/lib/products";
import { PhotoSlot } from "@/components/ui/PhotoSlot";

/**
 * The bag's photos as full-size 4:5 slides in a row that swipes sideways, with the edge of the next slide
 * showing on the right so the visitor sees there is more (owner's request, 25 Dec). The main photo is never
 * shrunk to fit. Arrow buttons at the sides move one photo at a time (owner's request). A tap on the photo moves to
 * the next one (or opens the product page, from the quick view); a tap on the peeking slide moves to that one.
 *
 * Picking a colour puts its photo on the first slide (see slidesFor); the first slide keeps every colour photo
 * loaded on top of each other and shows the picked one, so the swap is instant.
 */
export function PhotoCarousel({
  photos,
  index,
  onIndex,
  alt,
  sizes,
  extra = [],
  preloadFirst = false,
  first,
  fill = false,
  onOpen,
  label = "Photo",
  lazy = false,
  slideWidth = "88%",
}: {
  photos: GalleryItem[];
  index: number;
  onIndex: (i: number) => void;
  alt: string;
  sizes: string;
  /** Every photo a colour tap can bring to the first slide, kept loaded under it so the swap is instant. */
  extra?: string[];
  preloadFirst?: boolean;
  /** Wraps the first slide's photo (the product page passes its ViewTransition from the card). */
  first?: (photo: React.ReactNode) => React.ReactNode;
  /** Fill the parent's height (the quick view): each slide is as tall as the box, 4:5, at most 88% wide. */
  fill?: boolean;
  /** Tapping the photo on show calls this (the quick view opens the product page); otherwise it moves to the next photo. */
  onOpen?: () => void;
  /** Start of the arrow buttons' labels, e.g. the bag's name. */
  label?: string;
  /** Load photos only as they come near the screen (a long grid of cards). */
  lazy?: boolean;
  /** How wide each slide is; the rest shows the next one peeking in. */
  slideWidth?: string;
}) {
  const row = useRef<HTMLDivElement>(null);
  const current = useRef(index);
  const settle = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Distance from one slide to the next.
  const step = () => {
    const el = row.current;
    const [a, b] = el ? (Array.from(el.children) as HTMLElement[]) : [];
    return a && b ? b.offsetLeft - a.offsetLeft : (el?.clientWidth ?? 1);
  };

  // Index changed from outside (a thumbnail, a colour tap, a tap on the photo): scroll to it.
  useEffect(() => {
    current.current = index;
    const el = row.current;
    if (!el) return;
    const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 2;
    if ((atEnd ? photos.length - 1 : Math.round(el.scrollLeft / step())) === index) return;
    el.scrollTo({ left: index * step(), behavior: "smooth" });
  }, [index, photos.length]);

  // A swipe: once the row stops, report the slide it settled on.
  const onScroll = () => {
    if (settle.current) clearTimeout(settle.current);
    settle.current = setTimeout(() => {
      const el = row.current;
      if (!el) return;
      // At the far end it is the last slide, which sits at the right edge with the one before peeking in on the left.
      const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 2;
      const i = atEnd ? photos.length - 1 : Math.min(photos.length - 1, Math.round(el.scrollLeft / step()));
      if (i !== current.current) {
        current.current = i;
        onIndex(i);
      }
    }, 90);
  };
  useEffect(() => () => void (settle.current && clearTimeout(settle.current)), []);

  const img = (src: string, i: number, on: boolean, key?: string) => (
    <Image
      key={key}
      src={src}
      alt={on ? alt : ""}
      fill
      sizes={sizes}
      draggable={false}
      {...(i === 0 && preloadFirst ? { preload: true } : { loading: lazy ? ("lazy" as const) : ("eager" as const) })}
      className={`select-none object-cover ${on ? "opacity-100" : "pointer-events-none opacity-0"}`}
    />
  );

  const last = photos.length - 1;
  const arrow =
    "absolute top-1/2 z-[2] flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center border-none bg-white/50 p-0 text-ink backdrop-blur-[4px] disabled:pointer-events-none disabled:opacity-0";
  return (
    <div className={fill ? "absolute inset-0" : "relative"}>
    <div
      ref={row}
      onScroll={onScroll}
      className={`no-scrollbar flex snap-x snap-mandatory gap-1 overflow-x-auto overscroll-x-contain ${fill ? "h-full" : ""}`}
    >
      {photos.map((ph, i) => {
        let body: React.ReactNode;
        if (!ph.src) body = <PhotoSlot label={ph.label} className="absolute inset-0 h-full w-full" />;
        else if (i === 0 && extra.length) {
          const all = [ph.src, ...extra.filter((s) => s !== ph.src)];
          body = all.map((src) => img(src, i, src === ph.src, src));
        } else body = img(ph.src, i, true);
        return (
          <button
            key={i}
            type="button"
            onClick={() => (i !== index ? onIndex(i) : onOpen ? onOpen() : onIndex((index + 1) % photos.length))}
            aria-label={
              i !== index ? `Photo ${i + 1} of ${photos.length}` : onOpen ? `Open the ${label} page` : `Next photo, ${index + 1} of ${photos.length}`
            }
            className={`relative aspect-[4/5] flex-none cursor-pointer border-none ${i === last ? "snap-end" : "snap-start"} bg-[#F5F4F2] p-0 ${fill ? "h-full" : ""}`}
            style={fill ? { maxWidth: slideWidth } : { width: slideWidth }}
          >
            {i === 0 && first ? first(body) : body}
          </button>
        );
      })}
    </div>
    {photos.length > 1 && (
      <>
        <button type="button" onClick={() => onIndex(index - 1)} disabled={index === 0} aria-label={`${label}: previous photo`} className={`${arrow} left-2`}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <button type="button" onClick={() => onIndex(index + 1)} disabled={index === last} aria-label={`${label}: next photo`} className={arrow}
          // On the photo itself, not over the next one peeking in.
          style={{ right: fill ? 8 : `calc(100% - ${slideWidth} + 8px)` }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </>
    )}
    </div>
  );
}
