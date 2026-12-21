import { CategoryGrid } from "@/components/home/CategoryGrid";
import { CollectionBanner } from "@/components/home/CollectionBanner";
import { HeroSlideshow } from "@/components/home/HeroSlideshow";
import { InstagramGrid } from "@/components/home/InstagramGrid";
import { PrivateList } from "@/components/home/PrivateList";
import { shots } from "@/components/home/ArtImage";
import { Header } from "@/components/layout/Header";
import { TrustStrip } from "@/components/layout/TrustStrip";
import { ProductRow } from "@/components/product/ProductRow";
import { QuickViewProvider } from "@/components/product/QuickView";
import { JsonLd } from "@/components/ui/JsonLd";
import { getRow } from "@/lib/products";
import { categoryLinks } from "@/lib/nav";
import { site, whatsappLink } from "@/lib/site";

export const metadata = { alternates: { canonical: "/" } };

/** Home page, in the order of SPEC.md 6.2 and taj-build-spec/design/home-*.html. */
export default function Home() {
  const wa = whatsappLink("Hello TAJ, I have a question.") ?? "#trust";

  return (
    <QuickViewProvider>
      <Header variant="overlay" whatsappHref={wa} />
      <main id="main">
        <HeroSlideshow />
        <CategoryGrid />
        <ProductRow
          id="new"
          title="New Arrivals"
          headingWeight="font-medium phone:font-bold"
          viewAllHref="/collections/new-arrivals"
          products={getRow("newArrivals")}
          className=""
        />

        <CollectionBanner
          shot={shots.floral}
          alt="Floral top-handle bag on a wooden stool in a meadow"
          script="Florals, reimagined"
          title="The Floral Collection"
          cta="Shop Premium Bags"
          href={categoryLinks.premiumBags.href}
        />
        <ProductRow id="premium" title="The Premium Collection" viewAllHref={categoryLinks.premiumBags.href} products={getRow("premium")} />

        <CollectionBanner
          shot={shots.crystal}
          alt="Gold, silver and black crystal clutches on cream stone steps"
          script="For the evenings that matter"
          title="The Crystal Collection"
          cta="Shop Crystal Clutches"
          href={categoryLinks.fancyClutches.href}
          softOnPhone
        />
        <ProductRow id="crystal" title="The Crystal Collection" viewAllHref={categoryLinks.fancyClutches.href} products={getRow("crystal")} />

        <CollectionBanner
          shot={shots.totes}
          alt="Cream suede tote with coffee and sunglasses on a boucle sofa"
          script="Everything, beautifully carried"
          title="The Tote Collection"
          cta="Shop Totes"
          href={categoryLinks.totes.href}
        />
        <ProductRow id="totes" title="The Tote Collection" viewAllHref={categoryLinks.totes.href} products={getRow("totes")} />

        <CollectionBanner
          shot={shots.curve}
          alt="Green hobo and brown baguette bags on driftwood"
          script="Soft curves, after dark"
          title="The Curve Collection"
          cta="Shop Cross-body"
          href={categoryLinks.crossBody.href}
        />
        <ProductRow id="crossbody" title="The Cross-body Collection" viewAllHref={categoryLinks.crossBody.href} products={getRow("crossBody")} />

        <InstagramGrid />
        <PrivateList whatsappNumber={site.whatsapp} />
        <TrustStrip whatsappHref={wa} />
      </main>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Store",
          name: site.name,
          url: site.url,
          address: { "@type": "PostalAddress", addressLocality: site.city, addressCountry: "PK" },
          paymentAccepted: "Cash",
          currenciesAccepted: "PKR",
        }}
      />
    </QuickViewProvider>
  );
}
