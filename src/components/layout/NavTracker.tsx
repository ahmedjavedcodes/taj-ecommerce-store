"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** The last page shown in this tab. Kept outside the component, so it survives the header remounting on each page. */
let lastPath: string | null = null;

/**
 * Notes that the visitor has moved between store pages, so the product page's back arrow can go back rather than
 * leave the store. Its own component, inside <Suspense> in the header, so reading the address doesn't stop pages
 * such as /order/[id] from being prerendered.
 */
export function NavTracker() {
  const pathname = usePathname();
  useEffect(() => {
    if (lastPath && lastPath !== pathname) sessionStorage.setItem("taj-in-app", "1");
    lastPath = pathname;
  }, [pathname]);
  return null;
}
