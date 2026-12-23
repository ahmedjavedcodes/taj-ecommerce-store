"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { trackAddToBag } from "@/lib/pixels";
import { bagData, track } from "@/lib/track";

/** One line in the bag: a bag in one colour. */
export type CartLine = {
  variantId: string;
  slug: string;
  name: string;
  colour: string;
  hex: string | null;
  /** Unit price in PKR. Re-checked on the server at checkout (SPEC.md 8.3). */
  price: number;
  qty: number;
  /** Stock: the quantity can't go above it. */
  max: number;
  image?: string | null;
};

type Bag = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  open: boolean;
  setOpen: (open: boolean) => void;
  /** Adds one and opens the bag drawer (SPEC.md 6.7), unless `open: false` ("Buy it now" goes to checkout). */
  add: (line: Omit<CartLine, "qty">, opts?: { open?: boolean }) => void;
  setQty: (variantId: string, qty: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
};

/** localStorage key from SPEC.md 6.7. The bag survives reloads. */
const KEY = "taj-bag";
const MAX_PER_LINE = 10;
const BagContext = createContext<Bag | null>(null);

export function BagProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);
  // State, not a ref: saving must wait for a render that already holds the saved bag.
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "[]");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reading localStorage once after hydration
      if (Array.isArray(saved)) setLines(saved.filter((l) => l && typeof l.variantId === "string" && l.qty > 0));
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(lines));
  }, [lines, loaded]);

  // Visitor tracking: what was added or taken out, with the whole bag. Skips loading the saved bag,
  // changes made in another tab (that tab records them) and emptying the bag after an order.
  const prev = useRef<CartLine[] | null>(null);
  const silent = useRef(false);
  useEffect(() => {
    if (!loaded) return;
    const before = prev.current;
    prev.current = lines;
    if (before === null || silent.current) {
      silent.current = false;
      return;
    }
    const data = bagData(lines);
    for (const l of lines) {
      const was = before.find((b) => b.variantId === l.variantId)?.qty ?? 0;
      if (l.qty > was) track("add_to_bag", { product: l.slug, data: { ...data, name: l.name, colour: l.colour, price: l.price } });
      else if (l.qty < was) track("remove_from_bag", { product: l.slug, data: { ...data, name: l.name, colour: l.colour } });
    }
    for (const b of before) {
      if (!lines.some((l) => l.variantId === b.variantId)) {
        track("remove_from_bag", { product: b.slug, data: { ...data, name: b.name, colour: b.colour } });
      }
    }
  }, [lines, loaded]);

  // Keep several open tabs in step.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== KEY) return;
      try {
        silent.current = true;
        setLines(JSON.parse(e.newValue || "[]"));
      } catch {}
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const add = useCallback((line: Omit<CartLine, "qty">, opts?: { open?: boolean }) => {
    setLines((ls) => {
      const cap = Math.min(line.max, MAX_PER_LINE);
      if (cap < 1) return ls;
      const found = ls.find((l) => l.variantId === line.variantId);
      if (found) return ls.map((l) => (l === found ? { ...l, ...line, qty: Math.min(l.qty + 1, cap) } : l));
      return [...ls, { ...line, qty: 1 }];
    });
    // Every add goes through here (product page, card, quick view, bag suggestions), so it is tracked once here.
    if (Math.min(line.max, MAX_PER_LINE) >= 1) {
      trackAddToBag({ id: line.slug, name: line.name, price: line.price, qty: 1, colour: line.colour });
    }
    if (opts?.open !== false) setOpen(true);
  }, []);

  const setQty = useCallback((variantId: string, qty: number) => {
    setLines((ls) =>
      ls
        .map((l) => (l.variantId === variantId ? { ...l, qty: Math.max(0, Math.min(qty, l.max, MAX_PER_LINE)) } : l))
        .filter((l) => l.qty > 0),
    );
  }, []);

  const remove = useCallback((variantId: string) => setLines((ls) => ls.filter((l) => l.variantId !== variantId)), []);
  const clear = useCallback(() => {
    silent.current = true;
    setLines([]);
  }, []);

  const value = useMemo<Bag>(
    () => ({
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      subtotal: lines.reduce((n, l) => n + l.qty * l.price, 0),
      open,
      setOpen,
      add,
      setQty,
      remove,
      clear,
    }),
    [lines, open, add, setQty, remove, clear],
  );

  return <BagContext.Provider value={value}>{children}</BagContext.Provider>;
}

export function useBag() {
  const c = useContext(BagContext);
  if (!c) throw new Error("useBag must be used inside BagProvider");
  return c;
}

/** Older pages call it the cart. */
export const useCart = useBag;
