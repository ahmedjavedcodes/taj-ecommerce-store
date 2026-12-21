import Image from "next/image";
import { Header } from "@/components/layout/Header";
import { ProductRow } from "@/components/product/ProductRow";
import { QuickViewProvider } from "@/components/product/QuickView";
import { Button } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/icons";
import { getRow } from "@/lib/products";
import { whatsappLink } from "@/lib/site";

/** Phase 1 check page: header, buttons and product cards side by side. Not linked or indexed. */
export const metadata = { title: "Foundation preview", robots: { index: false, follow: false } };

const label = "m-0 px-10 pt-12 pb-4 text-[12px] tracking-[0.16em] text-muted-2 uppercase phone:px-4";

export default function Preview() {
  const wa = whatsappLink("Hello TAJ, I have a question.") ?? "#";
  return (
    <QuickViewProvider>
      <main id="main">
        <p className={label}>Header over a photo (home page)</p>
        <div className="relative h-[220px] overflow-hidden bg-[#2B241E]">
          <Image src="/images/hero-clutches-16x9.jpg" alt="" fill sizes="100vw" className="object-cover" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-[240px] bg-[linear-gradient(180deg,rgba(0,0,0,0.62)_0%,rgba(0,0,0,0.32)_45%,rgba(0,0,0,0)_100%)]"
          />
          <Header variant="overlay" whatsappHref={wa} />
        </div>

        <p className={label}>White header (every other page)</p>
        <Header variant="white" whatsappHref={wa} current="/collections/fancy-clutches" />

        <p className={label}>Buttons</p>
        <div className="flex flex-wrap items-center gap-4 px-10 phone:px-4">
          <Button size="section">View all</Button>
          <Button variant="dark" size="add">
            Add
          </Button>
          <Button variant="dark" size="xl" className="w-[260px]">
            Add to bag
          </Button>
          <Button variant="outline" size="xl" className="w-[260px]">
            Buy it now
          </Button>
          <Button variant="outline" size="lg" className="w-[260px]">
            <WhatsAppIcon size={18} />
            Order on WhatsApp
          </Button>
          <Button variant="dark" size="lg" disabled className="w-[260px]">
            Sold out
          </Button>
          <span className="inline-flex bg-[#8a7f72] p-4">
            <Button variant="light" size="photo">
              Shop Fancy Clutches
            </Button>
          </span>
        </div>

        <p className={label}>Product cards</p>
        <ProductRow id="new" title="New Arrivals" headingWeight="font-medium phone:font-bold" viewAllHref="/collections/all" products={getRow("newArrivals")} className="" />
        <ProductRow id="crystal" title="The Crystal Collection" viewAllHref="/collections/all" products={getRow("crystal")} />
      </main>
    </QuickViewProvider>
  );
}
