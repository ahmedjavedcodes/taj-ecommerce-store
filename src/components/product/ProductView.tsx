"use client";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, ViewTransition } from "react";
import { useBag } from "@/components/bag/BagProvider";
import { DeliveryEstimate } from "@/components/bag/DeliveryEstimate";
import { DELIVERY_CHARGE, DELIVERY_DAYS, FREE_DELIVERY_FROM } from "@/lib/delivery";
import { formatPKR } from "@/lib/format";
import { flyToBag, flyToFavourites } from "@/components/bag/flyToBag";
import { buttonClass } from "@/components/ui/Button";
import { chipBox, TagChip } from "@/components/ui/Chip";
import { HeartIcon, WhatsAppIcon } from "@/components/ui/icons";
import { PhotoSlot } from "@/components/ui/PhotoSlot";
import { useFavourite } from "@/lib/favourites";
import { coverIndex, galleryFor, photoStack, lineFor, needsColour, sellable, type Product } from "@/lib/products";
import { ColourRow } from "./ColourRow";
import { PhotoCarousel } from "./PhotoCarousel";
import { useQuickView } from "./QuickView";
import { trackViewProduct } from "@/lib/pixels";
import { track } from "@/lib/track";

/** Care guides by material (owner's request). General care, no promises about the bag itself. */
const CARE: Record<"crystal" | "metal" | "canvas" | "leather", [string, string][]> = {
  crystal: [
    ["Storing", "Keep it in a soft pouch, away from other jewellery, so the stones stay unscratched."],
    ["Cleaning", "Wipe gently with a dry, soft cloth. No water or cleaner on the stones."],
    ["Everyday", "Let perfume, hairspray and lotion dry before you hold it."],
    ["Packing", "Carry only what fits easily, so the clasp closes without force."],
  ],
  metal: [
    ["Cleaning", "Wipe with a dry, soft cloth to lift fingerprints and keep the shine."],
    ["Everyday", "Keep it away from water, perfume and hairspray."],
    ["Storing", "Keep it in a soft pouch so the polished finish stays unscratched."],
  ],
  canvas: [
    ["Regular care", "Use a slightly damp, soft cloth for dust and marks, then let it dry in the air."],
    ["Everyday", "Keep it out of strong sun and away from heat, and keep pens capped inside."],
    ["Storing", "Fill it with paper and keep it in a soft bag, so it holds its shape."],
  ],
  leather: [
    ["Regular care", "Wipe with a dry or slightly damp soft cloth. Always clean in the direction of the grain."],
    ["Everyday", "Keep it away from rain, strong sun and heat. Light colours pick up colour from dark denim."],
    ["Storing", "Fill it with paper and keep it in a soft bag, so it holds its shape."],
  ],
};
const tabBody = "flex flex-col gap-2 text-[14px] leading-[1.6] text-[#3F3C37]";

/**
 * Product page (SPEC.md 6.6, design: product.html). Desktop: thumbnails stacked on the left, the
 * 4:5 photo beside them (fitting the window), a sticky 460px info column on the right.
 * Phone: the photo is a little shorter than 4:5 when needed, so the name, price and colour row show
 * on the first screen above the fixed Add to bag / Buy it now bar. Phone: photo full width, info below. Tablet (701-1023px): stacked like
 * the phone layout, centred at up to 640px wide, so the photo isn't squeezed by the info column. Tap the photo for the next one.
 */
export function ProductView({
  product: p,
  pair,
  askHref,
  backHref,
}: {
  product: Product;
  pair: Product[];
  /** wa.me links, or null while the WhatsApp number is not set. */
  askHref: string | null;
  backHref: string | null;
}) {
  // Nothing is chosen at first (owner's rule): the group photo shows and a bag with colours waits for a pick.
  const multi = needsColour(p);
  const [colour, setColour] = useState<number | null>(multi ? null : 0);
  const [warn, setWarn] = useState(false);
  const [img, setImg] = useState(0);
  const [fav, toggleFav] = useFavourite(p.slug);
  // Hearting: the photo flies into the heart in the header (owner's request). Nothing opens.
  const heart = () => {
    if (!fav) flyToFavourites(photoBox.current?.getBoundingClientRect(), photos[k]?.src);
    toggleFav();
  };
  const { add } = useBag();
  const { open: openQuickView } = useQuickView();
  const colourRow = useRef<HTMLDivElement>(null);
  const buyBar = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const photoBox = useRef<HTMLDivElement>(null);

  const photos = galleryFor(p, colour);
  const k = Math.min(img, photos.length - 1);
  const col = colour === null ? undefined : p.colours[colour];
  const line = lineFor(p, colour);
  const buyable = sellable(p);
  const pick = (j: number) => {
    setColour(j);
    setWarn(false);
    const at = coverIndex(p, j);
    if (at >= 0) setImg(at); // instant: every photo is already loaded
  };
  // Add to bag / Buy it now with no colour picked: bring the colour row into view and say so.
  const askColour = () => {
    setWarn(true);
    colourRow.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  const addToBag = () => {
    if (!line) return multi && colour === null && buyable ? askColour() : undefined;
    flyToBag(photoBox.current?.getBoundingClientRect(), line.image).then(() => add(line));
  };
  const buyNow = () => {
    if (!line) return multi && colour === null && buyable ? askColour() : undefined;
    add(line, { open: false });
    router.push("/checkout");
  };
  // Product viewed: once on opening, and again when another colour is picked.
  const viewPrice = line?.price;
  const viewColour = col?.name;
  useEffect(() => {
    trackViewProduct({ id: p.slug, name: p.name, price: viewPrice ?? 0, colour: viewColour });
    track("view_product", { product: p.slug, data: { name: p.name, colour: viewColour, price: viewPrice ?? 0 } });
  }, [p.slug, p.name, viewPrice, viewColour]);
  // Phone and tablet: the buttons live in a bar fixed to the bottom of the screen (owner's request);
  // the page gets room at the bottom so the bar never covers the footer.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("has-buy-bar");
    // The bar's height changes with the colour rows: keep the page's bottom padding the same.
    const bar = buyBar.current;
    const ro = bar && typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => root.style.setProperty("--buy-bar", `${bar.offsetHeight}px`)) : null;
    if (bar) ro?.observe(bar);
    return () => {
      ro?.disconnect();
      root.classList.remove("has-buy-bar");
      root.style.removeProperty("--buy-bar");
    };
  }, []);

  // Description points: only what the supplier's listing says (scripts/data/product-info.json). Nothing is shown
  // for details it doesn't give, such as a size (owner's request), and no placeholders.
  const points: [string, string][] = p.info?.points ?? (p.details ?? []).map((d): [string, string] => ["Detail", d]);
  const care = p.info ? CARE[p.info.care] : null;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_460px] items-start gap-x-10 px-10 pt-6 pb-24 mid:mx-auto mid:w-full mid:max-w-[640px] mid:grid-cols-1 mid:gap-y-6 mid:px-6 phone:grid-cols-1 phone:px-0 phone:pt-0 phone:pb-10">

      {/* Desktop: the whole 4:5 photo fits in the window under the header (no scrolling to see it);
          it is centred in its column. Phone: full width, as in the design. */}
      <div className="flex items-start justify-center gap-4">
        {/* Desktop: the other photos stacked down the left of the main photo (design: .pd-thumbs). */}
        <div className="no-scrollbar sticky top-[calc(var(--hdr-offset,0px)+24px)] hidden max-h-[calc(100svh-140px)] w-[88px] flex-none flex-col gap-3 overflow-y-auto p-[2px] min-[1024px]:flex">
          {photos.map((ph, j) => (
            <button
              key={`v-${j}`}
              type="button"
              onClick={() => setImg(j)}
              aria-label={`Photo ${j + 1}`}
              aria-current={j === k}
              className="relative aspect-[4/5] w-full flex-none cursor-pointer border-none bg-placeholder p-0 outline-offset-2 transition-opacity duration-200"
              style={{
                outline:
                  j === k ? "1px solid var(--ink)" : "1px solid transparent",
                opacity: j === k ? 1 : 0.7,
              }}
            >
              {ph.src ? (
                <Image
                  src={ph.src}
                  alt=""
                  fill
                  sizes="88px"
                  className="bg-[#F5F4F2] object-contain"
                />
              ) : (
                <PhotoSlot label={ph.label} className="h-full w-full" />
              )}
            </button>
          ))}
        </div>
        <div
          ref={photoBox}
          className="relative min-w-0 flex-1 desk:max-w-[calc((100svh-140px)*0.8)]"
        >
          {/* Full-size slides, the next one peeking in at the right (owner's request). */}
          <PhotoCarousel
            photos={photos}
            index={k}
            onIndex={setImg}
            alt={`${p.name}${col ? `, ${col.name}` : ""}`}
            sizes="(max-width: 700px) 88vw, calc((100vw - 580px) * 0.88)"
            extra={photoStack(p)}
            preloadFirst
            // The first photo shares its name with the card photo, so it glides in from the card.
            first={(photo) => (
              <ViewTransition name={k === 0 && colour === null ? `photo-${p.slug}` : undefined}>
                <span className="absolute inset-0 block">{photo}</span>
              </ViewTransition>
            )}
          />
          {p.tags.length > 0 && (
            <div className="pointer-events-none absolute top-4 left-4 flex gap-[6px]">
              {p.tags.map((t) => (
                <TagChip key={t} text={t} />
              ))}
            </div>
          )}
          <span
            className={`${chipBox} pointer-events-none absolute bottom-[18px] left-4 inline-flex items-center px-[9px] text-[13px] text-ink`}
          >
            {k + 1}/{photos.length}
          </span>
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[3px] bg-white/60"
          >
            <span
              className="absolute inset-y-0 bg-ink transition-[left] duration-300 ease-[ease]"
              style={{
                left: `${(100 * k) / photos.length}%`,
                width: `${100 / photos.length}%`,
              }}
            />
          </div>
        </div>
      </div>

      <div className="sticky top-[calc(var(--hdr-offset,0px)+24px)] flex flex-col gap-[22px] pt-2 mid:static phone:static phone:gap-[18px] phone:px-4 phone:pt-[14px]">
        {/* Phone and tablet: the thumbnails stay in a row above the title. */}
        <div className="no-scrollbar flex gap-2 overflow-x-auto min-[1024px]:hidden">
          {photos.map((ph, j) => (
            <button
              key={`t-${j}`}
              type="button"
              onClick={() => setImg(j)}
              aria-label={`Photo ${j + 1}`}
              aria-current={j === k}
              className="relative aspect-[4/5] w-[52px] flex-[0_0_52px] cursor-pointer border-none bg-placeholder p-0 outline-offset-[-1px]"
              style={{
                outline:
                  j === k ? "1px solid var(--ink)" : "1px solid transparent",
                opacity: j === k ? 1 : 0.7,
              }}
            >
              {ph.src ? (
                <Image
                  src={ph.src}
                  alt=""
                  fill
                  sizes="52px"
                  className="bg-[#F5F4F2] object-contain"
                />
              ) : (
                <PhotoSlot label={ph.label} className="h-full w-full" />
              )}
            </button>
          ))}
        </div>

        {/* Phone and tablet: the name and price show in the fixed bar with the colours (owner's request), so this
            row is hidden from view there; the h1 stays in the page for search engines and screen readers. */}
        <div className="flex items-start justify-between gap-5 max-[1023px]:sr-only">
          <h1 className="m-0 text-[22px] leading-[1.3] font-medium phone:text-[19px]">
            {p.name}
          </h1>
          <p className="m-0 text-[20px] font-medium whitespace-nowrap tabular-nums">
            {p.price}
            {p.compareAt && (
              <>
                {" "}
                <span className="ml-[6px] text-[16px] font-normal text-strike line-through">
                  {p.compareAt}
                </span>
              </>
            )}
          </p>
        </div>

        {/* Desktop: the colours sit here. Phone and tablet: they sit in the fixed bar at the bottom, always in view. */}
        {p.colours.length > 0 && (
          <div className="max-[1023px]:hidden">
            <ColourRow productName={p.name} colours={p.colours} selected={colour} onPick={pick} warn={warn} rowRef={colourRow} />
          </div>
        )}

        <div className="-mt-2 flex flex-col gap-1 text-[14px] text-muted">
          <p className="m-0">Pay cash when it arrives. Every order is confirmed on WhatsApp.</p>
          <p className="m-0 text-ink">
            <DeliveryEstimate />
          </p>
        </div>

        {/* Phone and tablet: favourites scrolls with the page (only the buy buttons are fixed). */}
        <button
          type="button"
          onClick={heart}
          aria-pressed={fav}
          className={buttonClass("outline", "lg", "h-12 w-full min-[1024px]:hidden")}
        >
          <HeartIcon size={18} strokeWidth={1.4} filled={fav} />
          {fav ? "Saved to favourites" : "Add to favourites"}
        </button>

        <div className="flex flex-col gap-[10px] max-[1023px]:hidden">
          <div className="flex gap-[10px]">
            <button
              type="button"
              onClick={addToBag}
              disabled={!buyable}
              className={buttonClass("dark", "xl", "flex-[1_1_auto]")}
            >
              {p.soldOut ? "Sold out" : "Add to bag"}
            </button>
            <button
              type="button"
              onClick={heart}
              aria-label={fav ? "Remove from favourites" : "Add to favourites"}
              aria-pressed={fav}
              className="flex size-14 flex-[0_0_56px] cursor-pointer items-center justify-center border border-ink bg-paper p-0 text-ink"
            >
              <HeartIcon size={22} strokeWidth={1.4} filled={fav} />
            </button>
          </div>
          {p.soldOut ? (
            backHref ? (
              <a
                href={backHref}
                target="_blank"
                rel="noopener"
                className={buttonClass("outline", "xl")}
              >
                <WhatsAppIcon size={18} />
                Tell me when it&apos;s back
              </a>
            ) : (
              <button
                type="button"
                disabled
                title="WhatsApp number not set yet: [YOUR WHATSAPP]"
                className={buttonClass("outline", "xl")}
              >
                Tell me when it&apos;s back
              </button>
            )
          ) : (
            <button
              type="button"
              disabled={!buyable}
              onClick={buyNow}
              className={buttonClass("outline", "xl")}
            >
              Buy it now
            </button>
          )}
        </div>

        {/* Product information as open/close sections (owner's request, after a reference): Description, Shipping
            information, Care guide and Questions. Description starts open. */}
        <div className="flex flex-col border-t border-line">
          <InfoSection title="Description" open>
            <div className={tabBody}>
              {p.description && <p className="m-0">{p.description}</p>}
              <ul className="m-0 flex list-none flex-col gap-[6px] p-0">
                {points.map(([label, text]) => (
                  <li key={label}>
                    <strong className="font-semibold text-ink">{label}:</strong> {text}
                  </li>
                ))}
              </ul>
            </div>
          </InfoSection>
          <InfoSection title="Shipping information">
            <ul className={`m-0 list-none p-0 ${tabBody}`}>
              <li>
                <strong className="font-semibold text-ink">Payment:</strong> Cash on delivery. You pay when it arrives.
              </li>
              <li>
                <strong className="font-semibold text-ink">Confirmation:</strong> We confirm every order with you on WhatsApp before it leaves.
              </li>
              <li>
                <strong className="font-semibold text-ink">Delivery time:</strong> {DELIVERY_DAYS.from} to {DELIVERY_DAYS.to} business days, anywhere in Pakistan.
              </li>
              <li>
                <strong className="font-semibold text-ink">Delivery charge:</strong> {formatPKR(DELIVERY_CHARGE)}, free on orders of {formatPKR(FREE_DELIVERY_FROM)} or more.
              </li>
              <li>
                <strong className="font-semibold text-ink">Returns:</strong> 7 days after you receive it, unused, with tags and
                in its original packaging.{" "}
                <Link href="/returns" className="text-ink underline underline-offset-4">
                  Returns policy
                </Link>
              </li>
            </ul>
          </InfoSection>
          {care && (
            <InfoSection title="Care guide">
              <ul className={`m-0 list-none p-0 ${tabBody}`}>
                {care.map(([label, text]) => (
                  <li key={label}>
                    <strong className="font-semibold text-ink">{label}:</strong> {text}
                  </li>
                ))}
              </ul>
            </InfoSection>
          )}
          <InfoSection title="Questions">
            <div className={`${tabBody} gap-3`}>
                <p className="m-0">
                  Want to see it in a video first, or check the colour in
                  daylight? Ask us on WhatsApp.
                </p>
                {askHref ? (
                  <a
                    href={askHref}
                    target="_blank"
                    rel="noopener"
                    className={buttonClass(
                      "dark",
                      "add",
                      "h-[46px] self-start px-6",
                    )}
                  >
                    Ask on WhatsApp
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className={buttonClass(
                      "dark",
                      "add",
                      "h-[46px] self-start px-6",
                    )}
                  >
                    Ask on WhatsApp
                  </button>
                )}
              </div>
          </InfoSection>
        </div>

        {pair.length > 0 && (
          <div className="flex flex-col pt-[10px]">
            <p className="m-0 pb-[6px] text-[12px] tracking-[0.16em] text-muted-2 uppercase">
              Pair it with
            </p>
            {pair.map((s) => {
              const l = lineFor(s);
              const choose = needsColour(s) && sellable(s);
              return (
                <div
                  key={s.slug}
                  className="flex items-center gap-[14px] border-b border-line py-3"
                >
                  <span className="relative block h-20 w-16 flex-none bg-placeholder">
                    {s.images[0] && (
                      <Image
                        src={s.images[0]}
                        alt={s.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    )}
                  </span>
                  <div className="flex min-w-0 flex-[1_1_auto] flex-col gap-[6px]">
                    <a
                      href={`/products/${s.slug}`}
                      className="text-[15px] text-ink hover:text-hover"
                    >
                      {s.name}
                    </a>
                    <p className="m-0 text-[14px] font-medium tabular-nums">
                      {s.price}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!l && !choose}
                    onClick={(e) => {
                      // A bag with colours opens its quick view so a colour is picked first.
                      if (choose) return openQuickView(s, e.currentTarget);
                      if (l)
                        flyToBag(
                          e.currentTarget.parentElement?.firstElementChild?.getBoundingClientRect(),
                          l.image,
                        ).then(() => add(l));
                    }}
                    aria-label={choose ? `Choose a colour for ${s.name}` : `Add ${s.name}`}
                    className={buttonClass("dark", "add")}
                  >
                    {choose ? "Choose" : "Add"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
      {/* Phone and tablet: Add to bag and Buy it now always visible at the bottom of the screen. */}
      {/* The colours ride in the bar too, so they never scroll out of view (owner's request). */}
      <div ref={buyBar} className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] min-[1024px]:hidden">
        {/* The name and price ride in the bar too (owner's request): always fully in view, with the colours. */}
        <div className="flex items-baseline justify-between gap-3 pb-2">
          <p className="m-0 min-w-0 text-[16px] font-medium leading-[1.3]">
            {p.name}
            {/* The picked colour on its own line under the name (owner's request). */}
            {p.colours.length > 0 && (
              <span className={`block text-[14px] font-normal ${col ? "text-ink" : "text-muted"}`}>{col ? col.name : "Choose a colour"}</span>
            )}
          </p>
          <p className="m-0 flex-none text-right text-[16px] font-medium tabular-nums">
            {p.price}
            {p.compareAt && <span className="ml-2 text-[13px] font-normal text-strike line-through">{p.compareAt}</span>}
          </p>
        </div>
        {p.colours.length > 0 && <ColourRow compact size={22} productName={p.name} colours={p.colours} selected={colour} onPick={pick} warn={warn} />}
        <div className="flex gap-2">
        <button type="button" onClick={addToBag} disabled={!buyable} className={buttonClass("dark", "lg", "h-12 min-w-0 flex-1 px-3")}>
          {p.soldOut ? "Sold out" : "Add to bag"}
        </button>
        {p.soldOut ? (
          backHref ? (
            <a href={backHref} target="_blank" rel="noopener" className={buttonClass("outline", "lg", "h-12 min-w-0 flex-1 px-3 text-[14px]")}>
              Tell me when back
            </a>
          ) : null
        ) : (
          <button type="button" onClick={buyNow} disabled={!buyable} className={buttonClass("outline", "lg", "h-12 min-w-0 flex-1 px-3")}>
            Buy it now
          </button>
        )}
        </div>
      </div>
    </div>
  );
}

/** One open/close section of product information: a title row with + / −, and its text underneath. */
function InfoSection({ title, open = false, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  const [on, setOn] = useState(open);
  const id = useId();
  return (
    <div className="border-b border-line">
      <h2 className="m-0">
        <button
          type="button"
          onClick={() => setOn((v) => !v)}
          aria-expanded={on}
          aria-controls={id}
          className="flex h-14 w-full cursor-pointer items-center justify-between border-none bg-transparent p-0 text-left text-[16px] font-medium text-ink"
        >
          {title}
          <span aria-hidden="true" className="relative block size-3">
            <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-ink" />
            <span className={`absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-ink transition-transform duration-200 ${on ? "scale-y-0" : ""}`} />
          </span>
        </button>
      </h2>
      <div id={id} hidden={!on} className="pb-5">
        {children}
      </div>
    </div>
  );
}
