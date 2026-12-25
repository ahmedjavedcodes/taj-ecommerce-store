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
            When you place an order we keep your name, mobile number, city, address and the bags you ordered, and your
            email if you give one. We do not ask for card details, and you do not need an account.
          </p>
          <p className="mt-3">
            At checkout, once you have typed your mobile number, we keep your name, number and city even if you don&apos;t
            finish the order. Your address and notes are only kept if you place the order.
          </p>
          <p className="mt-3">
            We also record how the shop is used: which pages and bags are viewed, what goes in the bag, and roughly where
            visitors come from (for example Instagram, and their city). This is linked to a random code in your browser,
            not to your name.
          </p>
        </section>
        <section>
          <h2 className="font-display mb-2 text-2xl">Why</h2>
          <p>
            To confirm your order, deliver it and help if something goes wrong. If you leave checkout without ordering, we
            may message you once on WhatsApp to help you finish it. If you give your email and leave &quot;Email me new
            offers and products&quot; ticked, we email you new bags and offers; untick it, or ask us any time, and we stop.
            Knowing how the shop is used helps us improve it. We do not sell your details.
          </p>
          <p className="mt-3">
            When we advertise on Instagram, Facebook, TikTok or Google, their tools on this site note pages viewed, bags
            added and orders placed, so we can see which ads work. They are not given your name, number or address.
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
