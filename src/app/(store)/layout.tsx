import { BagDrawer } from "@/components/bag/BagDrawer";
import { BagProvider } from "@/components/bag/BagProvider";
import { ViewTransition } from "react";
import { Footer } from "@/components/layout/Footer";
import { Pixels } from "@/components/analytics/Pixels";
import { VisitTracker } from "@/components/analytics/VisitTracker";
import { getRow } from "@/lib/products";

/**
 * Shared by every store page: the bag (and its drawer) and the footer. The header is not here:
 * the home page lays it over the hero photo, and other pages get the white one from their group layout.
 */
export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <BagProvider>
      <div className="relative flex flex-1 flex-col bg-paper text-ink">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-paper focus:p-3 focus:text-ink"
        >
          Skip to content
        </a>
        {/* Page changes cross-fade softly; a bag's photo glides from its card to its page. */}
        <ViewTransition>{children}</ViewTransition>
        <Footer />
      </div>
      <BagDrawer newArrivals={getRow("newArrivals")} />
      <Pixels />
      <VisitTracker />
    </BagProvider>
  );
}
