"use client";
import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { useFavourite } from "@/lib/favourites";
import { lineFor, type Product } from "@/lib/products";
import { useBag } from "@/components/bag/BagProvider";
import { flyToBag } from "@/components/bag/flyToBag";
import { chipBox, TagRow } from "@/components/ui/Chip";
import { BagIcon, HeartIcon, PlusIcon } from "@/components/ui/icons";
import { titleCase } from "@/components/ui/PhotoSlot";
import { useQuickView } from "./QuickView";

const glow = "drop-shadow-[0_0_1.5px_rgba(255,255,255,0.95)]";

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
  // Quick add (owner's request): the first colour, straight into the bag. Null when sold out or [PRICE].
  const line = lineFor(p);
  const { open } = useQuickView();
  const href = `/products/${p.slug}`;
  const label = titleCase(p.name);
  // The category grid design draws the heart dark on every card and shows only the first tag.
  const light = !grid && p.iconTone === "light";

  return (
    <article
      data-reveal={grid ? true : undefined}
      // Grid: the whole card (4:5 photo + name and price, about 320px of page chrome) fits in the window,
      // so big 2-across cards never need a scroll to read; it is centred in its column.
      className={`group/card ${grid ? "mx-auto flex w-full max-w-[calc((100svh-320px)*0.8)] min-w-0 flex-col" : "flex flex-[0_0_clamp(230px,24%,360px)] snap-start flex-col"}`}>
      <div className="relative">
        <Link href={href} tabIndex={-1} aria-hidden="true" className="block overflow-hidden">
          {/* Same name as the product page photo, so the photo glides from the card into the page. */}
          <ViewTransition name={`photo-${p.slug}`}>
            {p.images[0] ? (
              <div className="relative aspect-[4/5] w-full bg-placeholder-2">
                <Image
                  src={p.images[0]}
                  alt={label}
                  fill
                  sizes={grid ? "(max-width: 700px) 50vw, 25vw" : "(max-width: 700px) 230px, (max-width: 1500px) 24vw, 360px"}
                  className="object-cover transition-[scale] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] group-hover/card:scale-[1.03]"
                />
              </div>
            ) : (
              <div className="flex aspect-[4/5] w-full items-center justify-center bg-placeholder text-[12px] text-muted">
                {label}
              </div>
            )}
          </ViewTransition>
        </Link>

        <TagRow tags={grid ? p.tags.slice(0, 1) : p.tags} />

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
            <span className="overflow-hidden text-[13px] text-ellipsis whitespace-nowrap text-muted">{p.colours[0].name}</span>
            <span className={`flex flex-shrink-0 items-center pr-[3px] ${grid ? "gap-[9px]" : "gap-[10px]"}`}>
              {p.colours.map((c, i) => (
                <span
                  key={c.name}
                  title={c.name}
                  aria-label={c.name}
                  className={`${grid ? "size-[13px]" : "size-[14px]"} rounded-full shadow-[inset_0_0_0_1px_rgba(14,14,14,0.18)]`}
                  style={{ background: c.hex, ...(i === 0 ? { outline: "1px solid var(--ink)", outlineOffset: 2 } : {}) }}
                />
              ))}
            </span>
          </div>
        )}
      </div>
    </article>
  );
}
