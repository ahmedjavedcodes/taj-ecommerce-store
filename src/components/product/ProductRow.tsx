import type { Product } from "@/lib/products";
import { ButtonLink } from "@/components/ui/Button";
import { secH, secHead } from "@/components/ui/styles";
import { ProductCard } from "./ProductCard";
import { RowScroller } from "./RowScroller";

/**
 * A heading on the left with "View all" on the right (linking to its category),
 * then the cards in a sideways-scrolling row with hover arrows on desktop.
 */
export function ProductRow({
  id,
  title,
  headingWeight = "font-medium",
  viewAllHref,
  products,
  className = "pt-16",
}: {
  id: string;
  title: string;
  /** The design sets row headings at 500; New Arrivals is 700 on phone. */
  headingWeight?: string;
  viewAllHref: string;
  products: Product[];
  /** Top padding: 64px, except New Arrivals which follows the category grid directly. */
  className?: string;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`pb-20 phone:pb-[52px] ${className}`}>
      <div data-reveal className={secHead}>
        <h2 id={`${id}-title`} className={`${secH} ${headingWeight}`}>
          {title}
        </h2>
        <ButtonLink href={viewAllHref} size="section">
          View all
        </ButtonLink>
      </div>
      <RowScroller>
        {products.map((p) => (
          <ProductCard key={p.slug} product={p} />
        ))}
      </RowScroller>
    </section>
  );
}
