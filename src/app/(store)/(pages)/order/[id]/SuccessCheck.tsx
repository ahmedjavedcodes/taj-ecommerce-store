"use client";
import { motion, useReducedMotion } from "motion/react";

/**
 * The peak of the whole visit. A ring draws, a check follows it and the ring answers with a small
 * overshoot. It plays once, then everything else on the page rises in behind it.
 */
export function SuccessCheck() {
  const reduce = useReducedMotion();
  const t = (d: number, dur: number) => (reduce ? { duration: 0 } : { delay: d, duration: dur, ease: [0.22, 1, 0.36, 1] as const });
  return (
    <motion.svg
      viewBox="0 0 120 120"
      className="h-28 w-28 text-accent"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      initial={{ scale: 0.9 }}
      animate={{ scale: reduce ? 1 : [0.9, 1, 1.12, 1] }}
      transition={reduce ? { duration: 0 } : { delay: 0.9, duration: 0.5, times: [0, 0.2, 0.6, 1] }}
    >
      <motion.circle cx="60" cy="60" r="52" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={t(0, 0.8)} />
      <motion.path d="M38 62l15 15 30-33" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={t(0.55, 0.45)} />
    </motion.svg>
  );
}
