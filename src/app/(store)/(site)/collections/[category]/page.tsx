import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CollectionView } from "@/components/category/CollectionView";
import { PageTitle } from "@/components/category/PageTitle";
import { QuickViewProvider } from "@/components/product/QuickView";
import { collections, productsIn, type CollectionSlug } from "@/lib/products";

const isCollection = (s: string): s is CollectionSlug => s in collections;

export function generateStaticParams() {
  return Object.keys(collections).map((category) => ({ category }));
}

export async function generateMetadata({ params }: PageProps<"/collections/[category]">) {
  const { category } = await params;
  if (!isCollection(category)) return {};
  const c = collections[category];
  return { title: c.title, description: c.intro, alternates: { canonical: `/collections/${category}` } };
}

/** Category page (SPEC.md 6.5): the 4 categories, New Arrivals and All use this template. */
export default function CollectionPage({ params }: PageProps<"/collections/[category]">) {
  // The params are read inside Suspense so every link to this route shares one instant shell.
  return (
    <Suspense fallback={<div className="min-h-[100vh]" />}>
      <Collection params={params} />
    </Suspense>
  );
}

async function Collection({ params }: { params: PageProps<"/collections/[category]">["params"] }) {
  const { category } = await params;
  if (!isCollection(category)) notFound();
  const c = collections[category];
  return (
    <QuickViewProvider>
      <PageTitle title={c.title} intro={c.intro} />
      <CollectionView products={productsIn(category)} label={c.title} />
    </QuickViewProvider>
  );
}
