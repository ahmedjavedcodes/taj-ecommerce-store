"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

/** Copies text. The label swaps to "Copied" with a small bounce, then goes back. */
export function CopyButton({ text, label = "Copy order number" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1800);
        } catch {}
      }}
      className="overflow-hidden text-sm underline underline-offset-4"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={done ? "done" : "idle"}
          initial={{ y: 12, opacity: 0, scale: 0.9 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: -12, opacity: 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 22 }}
          className="block"
        >
          {done ? "Copied" : label}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
