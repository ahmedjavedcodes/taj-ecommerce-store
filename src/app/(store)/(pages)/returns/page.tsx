import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Returns policy",
  description: "TAJ has a 7-day return policy: how to request a return, what can be returned and how refunds work.",
  alternates: { canonical: "/returns" },
};

/**
 * The supplier's returns policy, kept as it is at the owner's request (25 Dec 2026), with a 7-day window in place
 * of 30, TAJ in place of the supplier's name and WhatsApp in place of their email. The supplier's unfilled
 * return-address placeholder is left out.
 */
export default function Returns() {
  const wa = whatsappLink("Hello TAJ, I'd like to request a return.");
  const contact = wa ? (
    <a href={wa} className="underline underline-offset-4">
      on WhatsApp
    </a>
  ) : (
    "on WhatsApp"
  );
  return (
    <article className="mx-auto w-full max-w-2xl px-5 py-10 md:py-14">
      <Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "Returns policy", href: "/returns" }]} />
      <h1 className="font-display mt-6 text-5xl">Returns policy</h1>
      <div className="mt-8 flex flex-col gap-6 leading-relaxed">
        <section>
          <p>
            We have a 7-day return policy, which means you have 7 days after receiving your item to request a return.
          </p>
          <p className="mt-3">
            To be eligible for a return, your item must be in the same condition that you received it, unworn or unused,
            with tags, and in its original packaging. You&apos;ll also need the receipt or proof of purchase.
          </p>
          <p className="mt-3">To start a return, you can contact us {contact}.</p>
          <p className="mt-3">
            If your return is accepted, we&apos;ll send you a return shipping label, as well as instructions on how and where
            to send your package. Items sent back to us without first requesting a return will not be accepted.
          </p>
          <p className="mt-3">You can always contact us {contact} for any return question.</p>
        </section>
        <section>
          <h2 className="font-display mb-2 text-2xl">Damages and issues</h2>
          <p>
            Please inspect your order upon reception and contact us immediately if the item is defective, damaged or if
            you receive the wrong item, so that we can evaluate the issue and make it right.
          </p>
        </section>
        <section>
          <h2 className="font-display mb-2 text-2xl">Exceptions / non-returnable items</h2>
          <p>
            Certain types of items cannot be returned, like perishable goods (such as food, flowers, or plants), custom
            products (such as special orders or personalized items), and personal care goods (such as beauty products).
            We also do not accept returns for hazardous materials, flammable liquids, or gases. Please get in touch if you
            have questions or concerns about your specific item.
          </p>
          <p className="mt-3">Unfortunately, we cannot accept returns on sale items or gift cards.</p>
        </section>
        <section>
          <h2 className="font-display mb-2 text-2xl">Exchanges</h2>
          <p>
            The fastest way to ensure you get what you want is to return the item you have, and once the return is
            accepted, make a separate purchase for the new item.
          </p>
        </section>
        <section>
          <h2 className="font-display mb-2 text-2xl">European Union 14 day cooling off period</h2>
          <p>
            Notwithstanding the above, if the merchandise is being shipped into the European Union, you have the right to
            cancel or return your order within 14 days, for any reason and without a justification. As above, your item
            must be in the same condition that you received it, unworn or unused, with tags, and in its original
            packaging. You&apos;ll also need the receipt or proof of purchase.
          </p>
        </section>
        <section>
          <h2 className="font-display mb-2 text-2xl">Refunds</h2>
          <p>
            We will notify you once we&apos;ve received and inspected your return, and let you know if the refund was
            approved or not. If approved, you&apos;ll be automatically refunded on your original payment method within 10
            business days. Please remember it can take some time for your bank or credit card company to process and post
            the refund too.
          </p>
          <p className="mt-3">
            If more than 15 business days have passed since we&apos;ve approved your return, please contact us {contact}.
          </p>
        </section>
      </div>
    </article>
  );
}
