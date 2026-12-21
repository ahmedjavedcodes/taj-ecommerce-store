"use client";
import { useRef } from "react";

const arrow =
  "absolute top-[calc(clamp(230px,24vw,360px)*0.625)] z-[3] flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-none border-none bg-white/70 p-0 text-ink opacity-0 backdrop-blur-[4px] transition-opacity duration-200 ease-[ease] pointer-events-none hover-desk:group-hover/row:pointer-events-auto hover-desk:group-hover/row:opacity-100 focus-visible:pointer-events-auto focus-visible:opacity-100";

/**
 * A sideways-scrolling row of cards: swipe or trackpad, scroll-snap, no scrollbar.
 * Left/right arrows appear only on hover on desktop with a mouse (SPEC.md section 3).
 */
export function RowScroller({ children }: { children: React.ReactNode }) {
  const row = useRef<HTMLDivElement>(null);
  const by = (dir: number) => row.current?.scrollBy({ left: dir * row.current.clientWidth * 0.75, behavior: "smooth" });

  return (
    <div data-reveal className="group/row relative">
      <button type="button" onClick={() => by(-1)} aria-label="Previous bags" className={`${arrow} left-[52px]`}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>
      <button type="button" onClick={() => by(1)} aria-label="Next bags" className={`${arrow} right-[52px]`}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 5l7 7-7 7" />
        </svg>
      </button>
      <div
        ref={row}
        className="no-scrollbar flex snap-x snap-mandatory scroll-px-10 gap-4 overflow-x-auto px-10 phone:scroll-px-4 phone:gap-[10px] phone:px-4"
      >
        {children}
      </div>
    </div>
  );
}
