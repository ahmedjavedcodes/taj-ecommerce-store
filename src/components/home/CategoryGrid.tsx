"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { secH, secHead } from "@/components/ui/styles";
import { categoryLinks } from "@/lib/nav";

const tiles = [
  {
    ...categoryLinks.fancyClutches,
    img: "/images/tile-clutches.jpg",
    alt2: "/images/tile-clutches-product.jpg",
    alt2Text: "Gold, silver and black crystal clutches on stone steps",
  },
  {
    ...categoryLinks.crossBody,
    img: "/images/tile-crossbody.jpg",
    alt2: "/images/tile-crossbody-product.jpg",
    alt2Text: "Green hobo and brown baguette bags on driftwood",
  },
  {
    ...categoryLinks.premiumBags,
    img: "/images/tile-premium.jpg",
    alt2: "/images/tile-premium-product.jpg",
    alt2Text: "Floral top-handle bag on a wooden stool",
  },
  {
    ...categoryLinks.totes,
    img: "/images/tile-totes.jpg",
    alt2: "/images/tile-totes-product.jpg",
    alt2Text: "Cream suede tote with coffee and sunglasses on a boucle sofa",
  },
];

const sizes = "(max-width: 700px) 50vw, 25vw";

/**
 * Shop by Category: 4 tiles (2x2 on phone), names under them. Each shows the lifestyle photo;
 * on desktop hover it cross-fades to the product still. On touch screens the first tap
 * cross-fades and the second opens the category.
 */
export function CategoryGrid() {
  const [tapped, setTapped] = useState(-1);

  return (
    <section id="categories" className="pt-16 pb-[72px] phone:pt-12 phone:pb-[52px]">
      <div data-reveal className={secHead}>
        <h2 className={`${secH} font-bold`}>Shop by Category</h2>
      </div>
      <div data-reveal className="grid grid-cols-4 gap-[18px] px-10 phone:grid-cols-2 phone:gap-3 phone:px-4">
        {tiles.map((t, i) => (
          <Link
            key={t.href}
            href={t.href}
            onClick={(e) => {
              const hover = window.matchMedia("(hover: hover)").matches;
              if (!hover && tapped !== i) {
                e.preventDefault();
                setTapped(i);
              }
            }}
            className="group flex flex-col gap-[14px] text-ink"
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F1EFEB]">
              <Image src={t.img} alt={t.name} fill sizes={sizes} className="object-cover" />
              <Image
                src={t.alt2}
                alt={t.alt2Text}
                fill
                sizes={sizes}
                className={`object-cover transition-opacity duration-500 ease-[ease] group-hover:opacity-100 ${tapped === i ? "opacity-100" : "opacity-0"}`}
              />
            </div>
            <span className="text-[18px] phone:text-[14px]">{t.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
