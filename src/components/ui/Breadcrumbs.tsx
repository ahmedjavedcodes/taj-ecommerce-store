import Link from "next/link";
import { site } from "@/lib/site";
import { JsonLd } from "./JsonLd";

export function Breadcrumbs({ trail }: { trail: { name: string; href: string }[] }) {
  return (
    <>
      <nav aria-label="Breadcrumb" className="text-sm">
        <ol className="flex flex-wrap items-center gap-2 opacity-70">
          {trail.map((t, i) => (
            <li key={t.href} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden="true" className="opacity-40">/</span>}
              {i === trail.length - 1 ? (
                <span aria-current="page">{t.name}</span>
              ) : (
                <Link href={t.href} className="hover:underline">
                  {t.name}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: trail.map((t, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: t.name,
            item: `${site.url}${t.href}`,
          })),
        }}
      />
    </>
  );
}
