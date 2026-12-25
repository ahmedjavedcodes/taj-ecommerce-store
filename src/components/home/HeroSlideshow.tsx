"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { bannerH, btnPhoto, scriptLine } from "@/components/ui/styles";
import { categoryLinks } from "@/lib/nav";
import { ArtImage, shots, type Shot } from "./ArtImage";

const SLIDE_MS = 6000;

type Slide = {
  shot: { desktop: Shot; phone?: Shot; phonePosition?: string };
  alt: string;
  script: string;
  title: string;
  cta: string;
  href: string;
  /** Fancy Clutches and Cross-body sit middle-left on desktop; the others bottom-centre. On phone all are bottom-centre. */
  side?: boolean;
};

const slides: Slide[] = [
  {
    shot: shots.heroClutches,
    alt: "Woman in an emerald velvet dress holding a gold crystal clutch",
    script: "Light up the room",
    title: "Fancy Clutches",
    cta: "Shop Fancy Clutches",
    href: categoryLinks.fancyClutches.href,
    side: true,
  },
  {
    // Back at the owner's request (25 Dec), after Fancy Clutches, with the new street photos.
    shot: shots.heroCrossBody,
    alt: "Woman in an olive trench coat carrying a signature-print shoulder bag",
    script: "Hands free, all day",
    title: "Cross-body Bags",
    cta: "Shop Cross-body",
    href: categoryLinks.crossBody.href,
    // Text middle-left like Fancy Clutches (owner's request), over the open street on the left of the photo.
    side: true,
  },
  {
    shot: shots.heroPremium,
    alt: "Woman in a lilac dress carrying a floral top-handle bag through a meadow",
    script: "Made to be noticed",
    title: "The Premium Collection",
    cta: "Shop Premium Bags",
    href: categoryLinks.premiumBags.href,
  },
  {
    shot: shots.heroTotes,
    alt: "Woman in a camel coat carrying a cream suede tote",
    script: "Made for the everyday",
    title: "The Tote Collection",
    cta: "Shop Totes",
    href: categoryLinks.totes.href,
  },
];

/** The open slide's text rises into place, one line after another, as the photo arrives. */
const rise = (step: number) =>
  ["animate-[hero-rise_.8s_cubic-bezier(.2,.8,.2,1)_.2s_both]", "animate-[hero-rise_.8s_cubic-bezier(.2,.8,.2,1)_.3s_both]", "animate-[hero-rise_.8s_cubic-bezier(.2,.8,.2,1)_.4s_both]"][step];

const fadeBottom =
  "linear-gradient(180deg, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0) 20%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.62) 100%)";
const fadeSide =
  "linear-gradient(180deg, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0) 20%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.55) 100%), linear-gradient(90deg, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.12) 35%, rgba(0,0,0,0) 55%)";

/**
 * Hero slideshow (SPEC.md 6.2). Slides move sideways (owner's request); a touch swipe drags them. Its height is the design's 880px (760px on phone) but never taller
 * than the window, so the whole hero, button included, is visible without scrolling.
 * 4 slides (Cross-body back after Fancy Clutches, owner's request 25 Dec), 6 seconds each, looping. Thin dashes under it:
 * the open slide's dash is long and fills over the 6 seconds; tapping a dash jumps there.
 * Swipe on phone. Pauses while the tab is hidden; no autoplay with reduced motion.
 */
export function HeroSlideshow() {
  // The open slide, and the one before it, so only slides moving one place animate (no slide
  // ever sweeps across the screen when the loop wraps from the last slide to the first).
  const [pos, setPos] = useState({ cur: 0, prev: 0 });
  const cur = pos.cur;
  // Bumped on every (re)start so the dash fill animation starts again from empty.
  const [run, setRun] = useState(0);
  const [still, setStill] = useState(false);
  const [hidden, setHidden] = useState(false);
  // Touch swipe: the slides follow the finger, then settle on the next slide or spring back.
  const swipe = useRef<{ x: number; y: number; horizontal: boolean | null } | null>(null);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);

  const goTo = useCallback((n: number) => {
    setPos((p) => ({ prev: p.cur, cur: (n + slides.length) % slides.length }));
    setRun((r) => r + 1);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMq = () => setStill(mq.matches);
    const onVis = () => {
      setHidden(document.hidden);
      if (!document.hidden) setRun((r) => r + 1);
    };
    onMq();
    mq.addEventListener("change", onMq);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      mq.removeEventListener("change", onMq);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  useEffect(() => {
    if (still || hidden || dragging) return;
    const t = setTimeout(() => goTo(cur + 1), SLIDE_MS);
    return () => clearTimeout(t);
  }, [cur, run, still, hidden, dragging, goTo]);

  const n = slides.length;
  /** Where slide i sits relative to the open one: -1 left, 0 shown, 1 right (wrapping round). */
  const place = (i: number, at: number) => {
    let r = (i - at) % n;
    if (r > n / 2) r -= n;
    if (r < -n / 2) r += n;
    return r;
  };

  const endSwipe = (dx: number) => {
    const s = swipe.current;
    swipe.current = null;
    setDragging(false);
    setDragX(0);
    if (s?.horizontal && Math.abs(dx) > 50) goTo(dx < 0 ? cur + 1 : cur - 1);
  };

  return (
    <section
      aria-label="Featured collections"
      aria-roledescription="carousel"
      className="relative h-[min(880px,100svh)] touch-pan-y overflow-hidden bg-[#2B241E] text-paper phone:h-[min(760px,100svh)]"
      onPointerDown={(e) => {
        swipe.current = e.pointerType === "touch" ? { x: e.clientX, y: e.clientY, horizontal: null } : null;
      }}
      onPointerMove={(e) => {
        const s = swipe.current;
        if (!s) return;
        const dx = e.clientX - s.x;
        const dy = e.clientY - s.y;
        // Decide once whether this is a sideways swipe or the page scrolling.
        if (s.horizontal === null && Math.hypot(dx, dy) > 8) s.horizontal = Math.abs(dx) > Math.abs(dy);
        if (s.horizontal) {
          setDragging(true);
          setDragX(dx);
        }
      }}
      onPointerUp={(e) => endSwipe(swipe.current ? e.clientX - swipe.current.x : 0)}
      onPointerCancel={() => endSwipe(0)}
    >
      <div className="absolute inset-0">
        {slides.map((s, i) => {
          const on = i === cur;
          const Heading = i === 0 ? "h1" : "h2";
          const rel = place(i, cur);
          const animate = !dragging && Math.abs(rel - place(i, pos.prev)) <= 1;
          return (
            <div
              key={s.title}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${slides.length}`}
              aria-hidden={!on}
              inert={!on}
              className="absolute inset-0 will-change-transform"
              style={{
                transform: `translate3d(calc(${rel * 100}% + ${dragX}px), 0, 0)`,
                transition: animate ? "transform 700ms cubic-bezier(.2,.8,.2,1)" : "none",
                visibility: Math.abs(rel) > 1 ? "hidden" : "visible",
              }}
            >
              <ArtImage {...s.shot} alt={s.alt} eager={i === 0} />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{ background: s.side ? fadeSide : fadeBottom }}
              />
              <div
                key={on ? "open" : "closed"}
                className={
                  s.side
                    ? "absolute top-1/2 left-14 flex max-w-[520px] -translate-y-1/2 flex-col items-start gap-[14px] text-left phone:top-auto phone:bottom-[46px] phone:left-1/2 phone:w-[calc(100%-48px)] phone:max-w-none phone:-translate-x-1/2 phone:translate-y-0 phone:items-center phone:text-center"
                    : "absolute bottom-16 left-1/2 flex w-[min(820px,calc(100%-48px))] -translate-x-1/2 flex-col items-center gap-[14px] text-center phone:bottom-[46px]"
                }
              >
                <p className={`${scriptLine} ${on ? rise(0) : ""}`}>{s.script}</p>
                <Heading className={`${bannerH} ${on ? rise(1) : ""}`}>{s.title}</Heading>
                <Link href={s.href} className={`${btnPhoto} ${on ? rise(2) : ""}`}>
                  {s.cta}
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      <div className="absolute bottom-[22px] left-1/2 z-[3] flex -translate-x-1/2 items-center gap-2 phone:bottom-[14px] phone:gap-[6px]">
        {slides.map((s, i) => {
          const on = i === cur;
          return (
            <button
              key={s.title}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Show slide ${i + 1} of ${slides.length}`}
              aria-current={on}
              className="flex h-5 flex-none cursor-pointer items-center border-none bg-transparent p-0 transition-[width] duration-[400ms] ease-[ease] focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-paper"
              style={{ width: on ? 44 : 14 }}
            >
              <span className="relative block h-[2px] w-full overflow-hidden bg-white/50">
                {on && (
                  <span
                    key={run}
                    className="absolute inset-y-0 left-0 bg-paper"
                    style={
                      still
                        ? { width: "100%" }
                        : { width: 0, animation: `hero-fill ${SLIDE_MS}ms linear forwards`, animationPlayState: hidden ? "paused" : "running" }
                    }
                  />
                )}
              </span>
            </button>
          );
        })}
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-[240px] bg-[linear-gradient(180deg,rgba(0,0,0,0.62)_0%,rgba(0,0,0,0.32)_45%,rgba(0,0,0,0)_100%)]"
      />
    </section>
  );
}
