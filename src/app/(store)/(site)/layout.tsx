import { SiteHeader } from "@/components/layout/SiteHeader";
import { TrustStrip } from "@/components/layout/TrustStrip";
import { whatsappLink } from "@/lib/site";

/** Pages built to the new design (collections, products, favourites): white header, trust strip above the footer. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const wa = whatsappLink("Hello TAJ, I have a question.") ?? "/#trust";
  return (
    <>
      <SiteHeader whatsappHref={wa} />
      <main id="main" className="flex flex-1 flex-col">
        {children}
      </main>
      <TrustStrip whatsappHref={wa} />
    </>
  );
}
