"use client";
import { useCallback, useSyncExternalStore } from "react";
import { productSlugs, renamedSlugs } from "@/data/slugs";

/** Favourite bags, kept in this browser only. Shared so a card and the quick view stay in step. */
const KEY = "taj-favs";
const listeners = new Set<() => void>();
let cache: string[] | null = null;
const EMPTY: string[] = [];

function read(): string[] {
  if (cache) return cache;
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "[]");
    const saved: string[] = Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
    // A heart saved under a bag's older slug moves to its current one; hearts for bags that no longer exist are
    // dropped, so the count in the header matches the Favourites page.
    const known = new Set(productSlugs);
    cache = [...new Set(saved.map((s) => renamedSlugs[s] ?? s))].filter((s) => known.has(s));
    if (cache.length !== saved.length || cache.some((s, i) => s !== saved[i])) localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    cache = [];
  }
  return cache;
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      fn();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}

export function useFavourite(slug: string) {
  const list = useSyncExternalStore(subscribe, read, () => EMPTY);
  const on = list.includes(slug);
  const toggle = useCallback(() => {
    const now = read();
    cache = now.includes(slug) ? now.filter((s) => s !== slug) : [...now, slug];
    try {
      localStorage.setItem(KEY, JSON.stringify(cache));
    } catch {}
    listeners.forEach((l) => l());
  }, [slug]);
  return [on, toggle] as const;
}

/** All favourite slugs, newest first, plus whether this browser's list has been read yet. */
export function useFavourites() {
  const list = useSyncExternalStore(subscribe, read, () => EMPTY);
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return { slugs: [...list].reverse(), ready };
}
