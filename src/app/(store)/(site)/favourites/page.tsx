import { PageTitle } from "@/components/category/PageTitle";
import { QuickViewProvider } from "@/components/product/QuickView";
import { allProducts } from "@/lib/products";
import { FavouritesView } from "./FavouritesView";

export const metadata = {
  title: "Favourites",
  description: "The bags you have hearted at TAJ.",
  alternates: { canonical: "/favourites" },
  robots: { index: false, follow: true },
};

export default function FavouritesPage() {
  return (
    <QuickViewProvider>
      <PageTitle title="Favourites" intro="The bags you've hearted, saved in this browser." />
      <FavouritesView products={allProducts()} />
    </QuickViewProvider>
  );
}
