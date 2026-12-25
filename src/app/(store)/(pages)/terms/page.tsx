import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { terms } from "@/data/terms";
import { whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms that apply when you use the TAJ store and buy from us.",
  alternates: { canonical: "/terms" },
};

const linkClass = "underline underline-offset-4";

export default function Terms() {
  const wa = whatsappLink("Hello TAJ, I have a question about your terms.");
  // {privacy}, {returns} and {contact} in the text become links.
  const render = (text: string) =>
    text.split(/(\{privacy\}|\{returns\}|\{contact\})/).map((part, i) => {
      if (part === "{privacy}")
        return (
          <Link key={i} href="/privacy" className={linkClass}>
            here
          </Link>
        );
      if (part === "{returns}")
        return (
          <Link key={i} href="/returns" className={linkClass}>
            (Returns policy)
          </Link>
        );
      if (part === "{contact}")
        return wa ? (
          <a key={i} href={wa} className={linkClass}>
            on WhatsApp
          </a>
        ) : (
          "on WhatsApp"
        );
      return part;
    });
  return (
    <article className="mx-auto w-full max-w-2xl px-5 py-10 md:py-14">
      <Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "Terms of Service", href: "/terms" }]} />
      <h1 className="font-display mt-6 text-5xl">Terms of Service</h1>
      <div className="mt-8 flex flex-col gap-6 leading-relaxed">
        {terms.map((s) => (
          <section key={s.heading}>
            <h2 className="font-display mb-2 text-2xl">{s.heading}</h2>
            {s.paragraphs.map((p, i) => (
              <p key={i} className={i ? "mt-3" : undefined}>
                {render(p)}
              </p>
            ))}
          </section>
        ))}
      </div>
    </article>
  );
}
