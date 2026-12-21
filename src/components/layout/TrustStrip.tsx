import { WhatsAppIcon } from "@/components/ui/icons";

const cell = "flex flex-col px-10 py-9";
const title = "m-0 text-[15px] font-semibold tracking-[0.06em] uppercase";
const body = "m-0 text-[15px] leading-[1.5] text-hover";

/** Pay on delivery / Personally confirmed / Need a hand? */
export function TrustStrip({ whatsappHref }: { whatsappHref: string }) {
  return (
    <section data-reveal id="trust" aria-label="How ordering works" className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] border-y border-line-2">
      <div className={`${cell} gap-2`}>
        <p className={title}>Pay on Delivery</p>
        <p className={body}>Pay only once your bag is in your hands.</p>
      </div>
      <div className={`${cell} gap-2 border-l border-line-2`}>
        <p className={title}>Personally Confirmed</p>
        <p className={body}>We confirm every order with you on WhatsApp before it ships.</p>
      </div>
      <div className={`${cell} items-start gap-3 border-l border-line-2`}>
        <p className={title}>Need a hand?</p>
        <a
          href={whatsappHref}
          className="inline-flex items-center gap-2 border-b border-ink pb-[3px] text-[15px] text-ink hover:text-hover"
        >
          <WhatsAppIcon size={20} />
          Chat with us: [YOUR WHATSAPP]
        </a>
      </div>
    </section>
  );
}
