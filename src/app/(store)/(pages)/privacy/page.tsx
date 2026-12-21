import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What TAJ collects when you order, why, and how to ask us to delete it.",
  alternates: { canonical: "/privacy" },
};

export default function Privacy() {
  const wa = whatsappLink("Hello TAJ, I have a privacy question.");
  return (
    <article className="mx-auto w-full max-w-2xl px-5 py-10 md:py-14">
      <Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "Privacy policy", href: "/privacy" }]} />
      <h1 className="font-display mt-6 text-5xl">Privacy policy</h1>
      <div className="mt-8 flex flex-col gap-6 leading-relaxed">
        <section>
          <h2 className="font-display mb-2 text-2xl">What we collect</h2>
          <p>
            When you place an order we keep your name, mobile number, city, address and the bags you ordered. We do not
            ask for card details, and you do not need an account.
          </p>
        </section>
        <section>
          <h2 className="font-display mb-2 text-2xl">Why</h2>
          <p>
            Only to confirm your order, deliver it and help if something goes wrong. We do not sell your details or use
            them for advertising.
          </p>
        </section>
        <section>
          <h2 className="font-display mb-2 text-2xl">Who sees it</h2>
          <p>
            The TAJ team, and the courier who delivers your bag (name, phone and address only). Orders are stored with
            our database provider, Supabase.
          </p>
        </section>
        <section>
          <h2 className="font-display mb-2 text-2xl">Your bag on this device</h2>
          <p>Items you add to your bag are saved in your browser so they are still there when you come back.</p>
        </section>
        <section>
          <h2 className="font-display mb-2 text-2xl">Deleting your details</h2>
          <p>
            Ask us and we will delete your details, unless we must keep an order record by law.
            {wa && (
              <>
                {" "}
                <a href={wa} className="underline underline-offset-4">
                  Message us on WhatsApp
                </a>
                .
              </>
            )}
          </p>
        </section>
      </div>
    </article>
  );
}
