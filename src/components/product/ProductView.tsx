"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, ViewTransition } from "react";
import { useBag } from "@/components/bag/BagProvider";
import { DeliveryEstimate } from "@/components/bag/DeliveryEstimate";
import { DELIVERY_CHARGE, DELIVERY_DAYS, FREE_DELIVERY_FROM } from "@/lib/delivery";
import { formatPKR } from "@/lib/format";
import { flyToBag } from "@/components/bag/flyToBag";
import { buttonClass } from "@/components/ui/Button";
import { chipBox, TagChip } from "@/components/ui/Chip";
import { HeartIcon, WhatsAppIcon } from "@/components/ui/icons";
import { PhotoSlot } from "@/components/ui/PhotoSlot";
import { useFavourite } from "@/lib/favourites";
import { coverIndex, galleryFor, lineFor, needsColour, sellable, type Product } from "@/lib/products";
import { ColourRow } from "./ColourRow";
import { PhotoStack } from "./PhotoStack";
import { useQuickView } from "./QuickView";
import { trackViewProduct } from "@/lib/pixels";
import { track } from "@/lib/track";

const TABS = ["Details", "Delivery & returns", "Questions"] as const;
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
  const [tab, setTab] = useState(0);
  const [fav, toggleFav] = useFavourite(p.slug);
  const { add } = useBag();
  const { open: openQuickView } = useQuickView();
  const colourRow = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const ids = useId();
  const swipe = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const photoBox = useRef<HTMLDivElement>(null);

  const photos = galleryFor(p);
  const k = Math.min(img, photos.length - 1);
  const col = colour === null ? undefined : p.colours[colour];
  const line = lineFor(p, colour);
  const buyable = sellable(p);
  const go = (n: number) => setImg((n + photos.length) % photos.length);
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
    document.documentElement.classList.add("has-buy-bar");
    return () => document.documentElement.classList.remove("has-buy-bar");
  }, []);

  const details = [
    ...(p.details ?? []),
    "Size: [W × H × D cm]",
    "Strap: [DETACHABLE STRAP? CONFIRM]",
  ];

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
          <button
            type="button"
            onClick={() => {
              if (!swipe.current?.moved) go(k + 1);
            }}
            onPointerDown={(e) => {
              swipe.current =
                e.pointerType === "touch"
                  ? { x: e.clientX, y: e.clientY, moved: false }
                  : null;
            }}
            onPointerUp={(e) => {
              const s = swipe.current;
              if (!s) return;
              const dx = e.clientX - s.x;
              if (
                Math.abs(dx) > 40 &&
                Math.abs(dx) > Math.abs(e.clientY - s.y)
              ) {
                s.moved = true;
                go(dx < 0 ? k + 1 : k - 1);
              }
            }}
            aria-label={`Next photo, ${k + 1} of ${photos.length}`}
            className="relative block aspect-[4/5] w-full cursor-pointer touch-pan-y border-none bg-placeholder p-0 phone:aspect-auto phone:h-[clamp(270px,calc(100svh-410px),125vw)]"
          >
            {/* The group photo shares its name with the card photo, so it glides in from the card. */}
            <ViewTransition name={k === 0 && colour === null ? `photo-${p.slug}` : undefined}>
              <PhotoStack
                photos={photos}
                index={k}
                alt={`${p.name}${col ? `, ${col.name}` : ""}`}
                sizes="(max-width: 700px) 100vw, calc(100vw - 580px)"
                preloadFirst
              />
            </ViewTransition>
          </button>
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
              className="relative aspect-[4/5] w-[72px] flex-[0_0_72px] cursor-pointer border-none bg-placeholder p-0 outline-offset-[-1px]"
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
                  sizes="72px"
                  className="bg-[#F5F4F2] object-contain"
                />
              ) : (
                <PhotoSlot label={ph.label} className="h-full w-full" />
              )}
            </button>
          ))}
        </div>

        <div className="flex items-start justify-between gap-5">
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

        {multi && <ColourRow colours={p.colours} selected={colour} onPick={pick} warn={warn} rowRef={colourRow} />}

        <div className="-mt-2 flex flex-col gap-1 text-[14px] text-muted">
          <p className="m-0">Pay cash when it arrives. Every order is confirmed on WhatsApp.</p>
          <p className="m-0 text-ink">
            <DeliveryEstimate />
          </p>
        </div>

        {/* Phone and tablet: favourites scrolls with the page (only the buy buttons are fixed). */}
        <button
          type="button"
          onClick={toggleFav}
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
              onClick={toggleFav}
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

        <div className="flex flex-col gap-4">
          <div
            role="tablist"
            aria-label="Product information"
            className="flex gap-7 border-b border-line"
          >
            {TABS.map((t, j) => (
              <button
                key={t}
                type="button"
                role="tab"
                id={`${ids}-tab-${j}`}
                aria-selected={j === tab}
                aria-controls={`${ids}-panel`}
                onClick={() => setTab(j)}
                className={`-mb-px h-11 cursor-pointer border-x-0 border-t-0 border-b-2 bg-transparent p-0 text-[13px] font-semibold tracking-[0.12em] uppercase ${
                  j === tab
                    ? "border-ink text-ink"
                    : "border-transparent text-[#8A867E]"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <div
            role="tabpanel"
            id={`${ids}-panel`}
            aria-labelledby={`${ids}-tab-${tab}`}
          >
            {tab === 0 && (
              <div className={tabBody}>
                {p.description && <p className="m-0">{p.description}</p>}
                <ul className={`m-0 pl-[18px] ${tabBody}`}>
                  {details.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>
            )}
            {tab === 1 && (
              <div className={tabBody}>
                <p className="m-0">
                  Cash on delivery. We confirm every order with you on WhatsApp
                  before it leaves.
                </p>
                <p className="m-0">
                  Delivery time: {DELIVERY_DAYS.from}–{DELIVERY_DAYS.to} business days. Delivery charge:{" "}
                  {formatPKR(DELIVERY_CHARGE)}, free on orders of {formatPKR(FREE_DELIVERY_FROM)} or more.
                </p>
                <p className="m-0">Exchanges and returns: [YOUR POLICY].</p>
              </div>
            )}
            {tab === 2 && (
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
            )}
          </div>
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
      <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-line bg-paper px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] min-[1024px]:hidden">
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
  );
}
