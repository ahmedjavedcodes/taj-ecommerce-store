import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductRow } from "@/components/product/ProductRow";
import { ProductView } from "@/components/product/ProductView";
import { QuickViewProvider } from "@/components/product/QuickView";
import { JsonLd } from "@/components/ui/JsonLd";
import { allProducts, collections, getProduct, pairFor, priceNumber, relatedTo } from "@/lib/products";
import { site } from "@/lib/site";
import { waLink } from "@/lib/whatsapp";

export function generateStaticParams() {
  return allProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) return {};
  const category = collections[p.category].title;
  const description = `${p.name} from TAJ, ${category.toLowerCase()} curated in Lahore. ${
    priceNumber(p.price) ? `${p.price}. ` : ""
  }Cash on delivery across Pakistan.`;
  return {
    title: p.name, // the root layout adds " | TAJ"
    description,
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: { title: `${p.name} | TAJ`, description, images: p.images[0] ? [{ url: p.images[0] }] : undefined },
  };
}

/** Product page (SPEC.md 6.6). */
export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  // The params are read inside Suspense so every link to this route shares one instant shell.
  return (
    <Suspense fallback={<div className="min-h-[100vh]" />}>
      <ProductBody params={params} />
    </Suspense>
  );
}

async function ProductBody({ params }: { params: PageProps<"/products/[slug]">["params"] }) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();
  const url = `${site.url}/products/${p.slug}`;
  const price = priceNumber(p.price);
  const related = relatedTo(p);

  return (
    <QuickViewProvider>
      <ProductView
        product={p}
        pair={pairFor(p)}
        askHref={waLink(`Hi TAJ, I have a question about the ${p.name}: ${url}`)}
        backHref={waLink(`Hi TAJ, please tell me when the ${p.name} is back: ${url}`)}
      />
      {/* Related bags under the product (owner's request): same category, with quick view. */}
      {related.length > 0 && (
        <ProductRow
          id="related"
          title="You may also like"
          viewAllHref={`/collections/${p.category}`}
          products={related}
          className="border-t border-line pt-16 phone:pt-12"
        />
      )}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: p.name,
          url,
          image: p.images.map((i) => `${site.url}${i}`),
          category: collections[p.category].title,
          brand: { "@type": "Brand", name: "TAJ" },
          // No offer until the price is set; never review or rating fields (SPEC.md 2).
          ...(price
            ? {
                offers: {
                  "@type": "Offer",
                  url,
                  priceCurrency: "PKR",
                  price,
                  availability: p.soldOut ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
                },
              }
            : {}),
        }}
      />
    </QuickViewProvider>
  );
}
