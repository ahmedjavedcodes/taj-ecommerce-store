/** Shared class strings, transcribed from the approved design (design-handoff/design). */

import { buttonClass } from "./Button";

/** White box with black text, on photos: "Shop Totes", "Shop Premium Bags". */
export const btnPhoto = buttonClass("light", "photo");

/** Section "View all": black box, 44px tall, 38px on phone. */
export const btnSection = buttonClass("dark", "section");

/** Small uppercase label above a heading on ivory ("The Lookbook", "Follow the story"). */
export const kicker = "m-0 text-[13px] uppercase tracking-[0.32em] text-kicker";

/** The frosted chip for New / Sold out / -% tags. */
export const chip = "bg-white/55 backdrop-blur-[4px] px-[9px] py-[5px] text-[11px] uppercase tracking-[0.1em]";

/** Section heading row: heading left, button right. */
export const secHead =
  "flex items-center justify-between gap-4 px-10 pb-7 phone:gap-3 phone:px-4 phone:pb-[18px]";
export const secH = "m-0 text-[20px] uppercase tracking-[0.06em] phone:text-[15px] phone:tracking-[0.1em]";

/** Gradient behind the hero and banner text: left on desktop, top on phone. */
export const shootGrad =
  "pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(14,14,14,0.42)_0%,rgba(14,14,14,0.12)_42%,rgba(14,14,14,0)_60%)] phone:bg-[linear-gradient(180deg,rgba(14,14,14,0.6)_0%,rgba(14,14,14,0.25)_40%,rgba(14,14,14,0)_60%)]";

export const scriptLine = "m-0 font-script text-[clamp(30px,2.6vw,40px)] leading-[1.15] font-normal";
export const bannerH = "m-0 font-extrabold text-[clamp(26px,2.4vw,36px)] leading-[1.05] tracking-[0.01em] uppercase";
