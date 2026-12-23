"use client";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";
import { track } from "@/lib/track";

/** Records every page a visitor opens, and the page they leave from. Mounted in the store layout. */
export function VisitTracker() {
  return (
    <Suspense fallback={null}>
      <Pages />
    </Suspense>
  );
}

function Pages() {
  const pathname = usePathname();
  const since = useRef(0);

  useEffect(() => {
    since.current = Date.now();
    track("page");
  }, [pathname]);

  // Closing the tab, leaving for another site or reloading: note the page and how long they spent on it.
  useEffect(() => {
    const onHide = () => track("leave", { data: { seconds: Math.round((Date.now() - since.current) / 1000) } });
    window.addEventListener("pagehide", onHide);
    return () => window.removeEventListener("pagehide", onHide);
  }, []);

  return null;
}
