"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Reloads the page's data every 30 seconds while the tab is open, so live visits stay current. */
export function AutoRefresh({ seconds = 30 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, seconds * 1000);
    return () => clearInterval(t);
  }, [router, seconds]);
  return null;
}
