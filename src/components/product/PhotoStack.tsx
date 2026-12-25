"use client";
import Image from "next/image";
import type { GalleryItem } from "@/lib/products";
import { PhotoSlot } from "@/components/ui/PhotoSlot";

/**
 * Every photo of a bag stacked in one box, the one on show opaque and the rest hidden but already loaded,
 * so changing the photo (a colour tap, a swipe, a thumbnail) is instant: no load, no fade. Photos sit
 * whole (object-contain) on #F5F4F2, so no bag is cut off. A slot with no photo yet shows a labelled tile.
 */
export function PhotoStack({
  photos,
  index,
  alt,
  sizes,
  preloadFirst = false,
}: {
  photos: GalleryItem[];
  index: number;
  alt: string;
  sizes: string;
  /** Preload the first photo (the main photo of a page the visitor has just opened). */
  preloadFirst?: boolean;
}) {
  return (
    <span className="absolute inset-0 block bg-[#F5F4F2]">
      {photos.map((ph, i) => {
        const on = i === index;
        if (!ph.src) return on ? <PhotoSlot key={`slot-${i}`} label={ph.label} className="absolute inset-0 h-full w-full" /> : null;
        return (
          <Image
            key={ph.src}
            src={ph.src}
            alt={on ? alt : ""}
            fill
            sizes={sizes}
            draggable={false}
            {...(i === 0 && preloadFirst ? { preload: true } : { loading: "eager" as const })}
            className={`select-none object-contain ${on ? "opacity-100" : "pointer-events-none opacity-0"}`}
          />
        );
      })}
    </span>
  );
}
