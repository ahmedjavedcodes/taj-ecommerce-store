import { Header } from "@/components/layout/Header";
import { whatsappLink } from "@/lib/site";

/**
 * Shop, bag, checkout, order and privacy pages: a solid black header.
 * Their content keeps its earlier dark styling until those pages are restyled to the new design.
 */
export default function PagesLayout({ children }: { children: React.ReactNode }) {
  const wa = whatsappLink("Hello TAJ, I have a question.") ?? "/#trust";
  return (
    <>
      <Header variant="white" whatsappHref={wa} />
      <main id="main" className="flex flex-1 flex-col bg-ink text-ivory">
        {children}
      </main>
    </>
  );
}
