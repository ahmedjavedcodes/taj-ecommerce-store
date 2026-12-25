"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/components/bag/BagProvider";
import { BagIcon, HeartIcon, MenuIcon, WhatsAppIcon } from "@/components/ui/icons";
import { useFavourites } from "@/lib/favourites";
import { categoryLinks } from "@/lib/nav";
import { MobileMenu } from "./MobileMenu";

type Variant = "overlay" | "white";

/** Desktop nav links, uppercase. Hover puts a line through them: coral over the hero, grey on white. */
const navLink: Record<Variant, string> = {
  overlay:
    "py-[10px] text-paper hover:text-nav-hover hover:line-through hover:decoration-[1.5px] focus-visible:text-nav-hover focus-visible:line-through focus-visible:decoration-[1.5px]",
  white:
    "py-[10px] text-ink hover:text-hover hover:line-through hover:decoration-[1.5px] focus-visible:text-hover focus-visible:line-through focus-visible:decoration-[1.5px] aria-[current=page]:line-through aria-[current=page]:decoration-[1.5px]",
};

/**
 * The store header (SPEC.md 6.1).
 * - overlay: white over the home hero photo (the hero draws the dark top gradient)
 * - white: black on white with a hairline under it, for every other page
 * Desktop: Fancy Clutches / Cross-body / Totes, TAJ, Premium Bags / WhatsApp / favourites / bag.
 * Below 1100px (phone and tablet): menu, TAJ, favourites, bag. (The design has search where the heart is.)
 */
/** The last page shown in this tab. Kept outside the component, so it survives the header remounting on each page. */
let lastPath: string | null = null;

export function Header({
  variant = "white",
  whatsappHref,
  current,
}: {
  variant?: Variant;
  whatsappHref: string;
  /** href of the category page being shown, so its nav link is struck through. */
  current?: string;
}) {
  const [menu, setMenu] = useState(false);
  const burger = useRef<HTMLButtonElement>(null);
  // Note that the visitor has moved between store pages, so the product page's Back button can go back.
  const pathname = usePathname();
  const router = useRouter();
  // Product pages: a back arrow beside the menu (owner's request). It goes back when the visitor came from another
  // store page, otherwise to all bags.
  const showBack = (current ?? pathname)?.startsWith("/products/");
  const goBack = () => {
    const fromHere = sessionStorage.getItem("taj-in-app") === "1" || (document.referrer && new URL(document.referrer).origin === location.origin);
    if (fromHere && history.length > 1) router.back();
    else router.push("/collections/all");
  };
  useEffect(() => {
    if (lastPath && lastPath !== pathname) sessionStorage.setItem("taj-in-app", "1");
    lastPath = pathname;
  }, [pathname]);
  const { count, setOpen } = useCart();
  const { slugs: favs } = useFavourites();
  const favCount = favs.length;
  const { mode, animate, height, box, solid } = useScrollReveal(variant);
  // Pinned bars are white, except the desktop home bar while it is still over the hero.
  const look: Variant = mode === "rest" || !solid ? variant : "white";
  const fg = look === "overlay" ? "text-paper" : "text-ink";
  const link = navLink[look];
  const aria = (href: string) => (current === href ? ("page" as const) : undefined);

  const bar = (
    <header
      className={`relative z-[2] grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-8 px-10 py-[22px] phone:gap-3 phone:px-4 phone:py-3`}
    >
      <div className="flex min-w-0 items-center gap-1">
      <button
        ref={burger}
        type="button"
        onClick={() => setMenu(true)}
        aria-expanded={menu}
        aria-label="Open menu"
        className={`-ml-[10px] hidden size-11 cursor-pointer items-center justify-center border-none bg-transparent navc:flex ${fg}`}
      >
        <MenuIcon size={24} strokeWidth={1.6} />
      </button>
      {showBack && (
        <button
          type="button"
          onClick={goBack}
          aria-label="Go back"
          className={`-ml-[10px] mr-4 flex size-11 flex-none cursor-pointer items-center justify-center border-none bg-transparent p-0 navc:mr-0 navc:ml-0 ${fg}`}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
      )}
      <nav
        aria-label="Main"
        className="flex flex-wrap justify-start gap-x-10 gap-y-1 text-[13px] font-semibold tracking-[0.14em] uppercase navc:hidden"
      >
        {[categoryLinks.fancyClutches, categoryLinks.crossBody, categoryLinks.totes].map((c) => (
          <Link key={c.href} href={c.href} aria-current={aria(c.href)} className={link}>
            {c.name}
          </Link>
        ))}
      </nav>
      </div>
      <Link href="/" aria-label="TAJ home" className={`text-[40px] leading-none font-bold phone:text-[30px] ${fg}`}>
        TAJ
      </Link>
      <div className="flex flex-nowrap items-center justify-end gap-10 text-[13px] tracking-[0.14em] uppercase navc:gap-6 phone:gap-[18px]">
        <span className="font-semibold navc:hidden">
          <Link href={categoryLinks.premiumBags.href} aria-current={aria(categoryLinks.premiumBags.href)} className={link}>
            {categoryLinks.premiumBags.name}
          </Link>
        </span>
        <a href={whatsappHref} className={`flex items-center gap-2 font-semibold navc:hidden ${fg}`}>
          <WhatsAppIcon size={20} />
          WhatsApp
        </a>
        {/* Favourites in place of search (owner's request): the heart fills once a bag is hearted. */}
        <Link
          href="/favourites"
          aria-label={favCount ? `Favourites, ${favCount} ${favCount === 1 ? "bag" : "bags"}` : "Favourites"}
          aria-current={current === "/favourites" ? "page" : undefined}
          data-fav-icon
          className={`relative flex h-11 w-6 items-center justify-center ${fg}`}
        >
          <HeartIcon size={22} strokeWidth={1.6} filled={favCount > 0} />
          {/* How many bags are in Favourites (owner's request), drawn like the bag's count. */}
          {favCount > 0 && (
            <span
              key={favCount}
              className={`absolute -right-[9px] bottom-1 animate-[badge-bump_.35s_cubic-bezier(.2,.8,.2,1)] flex h-[18px] min-w-[18px] items-center justify-center rounded-[9px] border bg-ink text-[11px] tracking-normal text-paper ${look === "overlay" ? "border-paper" : "border-ink"}`}
            >
              {favCount}
            </span>
          )}
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          data-bag-icon
          aria-label={`Bag, ${count} items`}
          className={`relative flex h-11 w-6 cursor-pointer items-center justify-center border-none bg-transparent p-0 ${fg}`}
        >
          <BagIcon size={22} strokeWidth={1.6} />
          {/* The design draws the white-header count black on black; the number is shown white so it can be read. */}
          <span
            key={count}
            className={`absolute -right-[9px] bottom-1 animate-[badge-bump_.35s_cubic-bezier(.2,.8,.2,1)] flex h-[18px] min-w-[18px] items-center justify-center rounded-[9px] border bg-ink text-[11px] tracking-normal text-paper ${look === "overlay" ? "border-paper" : "border-ink"}`}
          >
            {count}
          </span>
        </button>
      </div>
    </header>
  );

  return (
    <>
      <div
        // z-40: above product cards (their hearts sit at z-2) when the bar is pinned over them.
        className={variant === "overlay" ? "absolute inset-x-0 top-0 z-40" : "relative z-40"}
        // Keeps the page from jumping up when the white bar leaves the flow to be pinned.
        style={mode !== "rest" && variant === "white" ? { height } : undefined}
      >
        <div
          ref={box}
          className={
            mode === "rest"
              ? variant === "white"
                ? "border-b border-line bg-paper text-ink"
                : ""
              : solid
                ? "fixed inset-x-0 top-0 z-40 border-b border-line bg-paper text-ink transition-[background-color,border-color] duration-300"
                : "fixed inset-x-0 top-0 z-40 border-b border-transparent bg-transparent transition-[background-color,border-color] duration-300"
          }
          style={
            mode === "rest"
              ? undefined
              : {
                  transform: mode === "shown" ? "translateY(0)" : "translateY(-100%)",
                  transition: animate ? "transform 300ms cubic-bezier(.2,.8,.2,1)" : "none",
                }
          }
        >
          {bar}
        </div>
      </div>
      {menu && (
        <MobileMenu
          whatsappHref={whatsappHref}
          bagCount={count}
          onBag={() => {
            setMenu(false);
            setOpen(true);
          }}
          onClose={() => {
            setMenu(false);
            requestAnimationFrame(() => burger.current?.focus());
          }}
        />
      )}
    </>
  );
}

type Mode = "rest" | "shown" | "hidden";
const COMPACT = "(max-width: 1099px)";

/**
 * Phone and tablet (below 1100px): the header scrolls away going down and slides back in,
 * pinned to the top, as soon as you scroll up (owner's request).
 * Desktop: the header is always visible, pinned to the top: white everywhere, except over the
 * home hero, where it stays see-through until the hero has scrolled past (owner's request).
 * Sets --hdr-offset so sticky bars below it (the category toolbar) move down while it shows.
 */
function useScrollReveal(variant: Variant) {
  const box = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<{ mode: Mode; animate: boolean; height: number; solid: boolean }>({
    mode: "rest",
    animate: false,
    height: 0,
    solid: true,
  });

  useEffect(() => {
    const mq = window.matchMedia(COMPACT);
    let last = window.scrollY;
    let mode: Mode = "rest";
    let solid = true;
    let frame = 0;
    // Next.js keeps visited pages alive (hidden) and shows them again on return, with their old
    // React state (e.g. "pinned"). So the first check after (re)showing always writes the state.
    let fresh = true;
    const set = (next: Mode, nextSolid = true) => {
      if (!fresh && next === mode && nextSolid === solid) return;
      fresh = false;
      const animate = mode !== "rest" && next !== "rest";
      mode = next;
      solid = nextSolid;
      const height = box.current?.offsetHeight ?? 0;
      setState({ mode: next, animate, height, solid: nextSolid });
      document.documentElement.style.setProperty("--hdr-offset", next === "shown" ? `${height}px` : "0px");
    };
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const h = box.current?.offsetHeight ?? 0;
      if (y <= 0) set("rest");
      else if (!mq.matches) {
        // Desktop: always visible. Inner pages pin the white bar at once; the home page keeps the
        // see-through bar over the hero and slides the white one down once the hero is passed.
        if (variant === "white") set("shown");
        else {
          // Home: pinned and see-through over the hero, white once the hero has scrolled past.
          const hero = document.querySelector<HTMLElement>("[aria-roledescription=carousel]");
          set("shown", y > (hero?.offsetHeight ?? h) - h);
        }
      } else if (y < last - 4) set("shown");
      else if (y > last + 4) set(y > h ? "hidden" : "rest");
      if (Math.abs(y - last) > 4 || y <= 0) last = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    mq.addEventListener("change", update);
    update();
    return () => {
      window.removeEventListener("scroll", onScroll);
      mq.removeEventListener("change", update);
      cancelAnimationFrame(frame);
      document.documentElement.style.removeProperty("--hdr-offset");
    };
  }, [variant]);

  return { ...state, box };
}
