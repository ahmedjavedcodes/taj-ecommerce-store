"use client";
import Image from "next/image";
import Link from "next/link";
import { useActionState, useCallback, useEffect, useRef, useState } from "react";
import { useBag, type CartLine } from "@/components/bag/BagProvider";
import { buttonClass } from "@/components/ui/Button";
import { DELIVERY_CHARGE, deliveryFor, FREE_DELIVERY_FROM } from "@/lib/delivery";
import { FreeDeliveryBar } from "@/components/bag/FreeDeliveryBar";
import { DeliveryEstimate } from "@/components/bag/DeliveryEstimate";
import { formatPKR } from "@/lib/format";
import { checkoutSchema, CITIES, fieldErrors, normalisePKMobile, OTHER_CITY, type CheckoutErrors } from "@/lib/validation";
import { placeOrder, type CheckoutState } from "./actions";
import { trackStartCheckout } from "@/lib/pixels";
import { bagData, track } from "@/lib/track";

/** Square, thin-bordered field with its label inside the box (it moves up once there is a value). */
const box =
  "peer block w-full rounded-none border border-line-2 bg-paper px-4 pt-[22px] pb-[8px] text-[16px] text-ink outline-none transition-colors placeholder-transparent focus:border-ink aria-[invalid=true]:border-sale";
const floatLabel =
  "pointer-events-none absolute top-[7px] right-4 left-4 truncate text-[12px] text-muted transition-all peer-placeholder-shown:top-[17px] peer-placeholder-shown:text-[16px] peer-focus:top-[7px] peer-focus:text-[12px]";
const sectionTitle = "m-0 text-[15px] font-semibold tracking-[0.06em] uppercase";

function Field({
  name,
  label,
  error,
  hint,
  textarea,
  ...rest
}: {
  name: string;
  label: string;
  error?: string;
  hint?: string;
  textarea?: boolean;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = `co-${name}`;
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className="flex flex-col gap-1">
      <div className="relative">
        {textarea ? (
          <textarea
            id={id}
            name={name}
            placeholder={label}
            rows={3}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={`${box} resize-y`}
            defaultValue={rest.defaultValue as string | undefined}
          />
        ) : (
          <input id={id} name={name} placeholder={label} aria-invalid={error ? true : undefined} aria-describedby={describedBy} className={box} {...rest} />
        )}
        <label htmlFor={id} className={floatLabel}>
          {label}
        </label>
      </div>
      {error ? (
        <p id={`${id}-error`} className="m-0 text-[13px] text-sale">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="m-0 text-[13px] text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

/** The bag lines with totals: the right column on desktop, a collapsible bar on phone. */
function Summary({ lines, subtotal, bad, scrollList }: { lines: CartLine[]; subtotal: number; bad?: string; scrollList?: boolean }) {
  const { setOpen } = useBag();
  const delivery = deliveryFor(subtotal);
  return (
    <div className="flex flex-col gap-5">
      <FreeDeliveryBar subtotal={subtotal} />
      <ul className={`m-0 flex list-none flex-col gap-4 p-0 ${scrollList ? "max-h-[34vh] overflow-y-auto overscroll-contain pt-2 pr-3" : ""}`}>
        {lines.map((l) => (
          <li key={l.variantId} className={`flex items-center gap-4 ${bad === l.variantId ? "outline outline-1 outline-sale outline-offset-4" : ""}`}>
            <span className="relative block h-20 w-16 flex-none bg-placeholder">
              {l.image && <Image src={l.image} alt={l.name} fill sizes="64px" className="object-cover" />}
              <span className="absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[11px] text-paper tabular-nums">
                {l.qty}
              </span>
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="text-[15px]">{l.name}</span>
              {l.colour && <span className="text-[13px] text-muted">{l.colour}</span>}
            </span>
            <span className="text-[15px] font-medium whitespace-nowrap tabular-nums">{formatPKR(l.price * l.qty)}</span>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => setOpen(true)} className="self-start inline-flex h-8 cursor-pointer items-center justify-center border border-ink bg-paper px-3 text-[13px] font-bold text-ink transition-colors hover:bg-ink hover:text-paper">
        Edit bag
      </button>
      <dl className="m-0 flex flex-col gap-2 border-t border-line pt-5 text-[15px]">
        <div className="flex justify-between">
          <dt>Subtotal</dt>
          <dd className="m-0 tabular-nums">{formatPKR(subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt>Delivery</dt>
          <dd className="m-0 text-right tabular-nums">{delivery ? formatPKR(delivery) : "Free"}</dd>
        </div>
        <div className="mt-2 flex items-baseline justify-between border-t border-line pt-4">
          <dt className="text-[17px] font-bold">Total</dt>
          <dd className="m-0 text-[20px] font-bold tabular-nums">
            <span className="mr-2 text-[12px] font-normal text-muted">PKR</span>
            {formatPKR(subtotal + delivery)}
          </dd>
        </div>
      </dl>
    </div>
  );
}

/**
 * COD checkout (SPEC.md 8.1). Desktop: form left, sticky order summary right. Phone: the summary
 * folds into a bar at the top ("Show order summary · Rs.31,000") and the form follows.
 */
export function CheckoutForm() {
  const { lines, subtotal } = useBag();
  const delivery = deliveryFor(subtotal);
  const total = subtotal + delivery;
  const [state, action, pending] = useActionState<CheckoutState, FormData>(placeOrder, {});
  const [clientErrors, setClientErrors] = useState<CheckoutErrors | null>(null);
  // Live check of the whole form: the Place order button stays disabled until it passes.
  const [missing, setMissing] = useState<number>(-1);
  const formRef = useRef<HTMLFormElement>(null);
  const recheck = () => {
    if (!formRef.current) return;
    const r = checkoutSchema.safeParse(Object.fromEntries(new FormData(formRef.current)));
    setMissing(r.success ? 0 : new Set(r.error.issues.map((i) => String(i.path[0]))).size);
  };
  // When a box loses focus, show (or clear) just that box's message.
  const checkField = (field: string) => {
    if (!formRef.current) return;
    const r = checkoutSchema.safeParse(Object.fromEntries(new FormData(formRef.current)));
    const msg = r.success ? undefined : fieldErrors(r.error)[field as keyof CheckoutErrors];
    setClientErrors((prev) => ({ ...(prev ?? {}), [field]: msg }));
  };
  const ready = missing === 0;
  const [city, setCity] = useState<string>("Lahore");
  const [showSummary, setShowSummary] = useState(false);
  const errors = { ...(state.fields ?? {}), ...(clientErrors ?? {}) };
  // Checkout started: once, as soon as the saved bag has loaded with something in it.
  const startTracked = useRef(false);
  useEffect(() => {
    if (startTracked.current || lines.length === 0) return;
    startTracked.current = true;
    trackStartCheckout(lines.map((l) => ({ id: l.slug, name: l.name, price: l.price, qty: l.qty, colour: l.colour })));
    track("checkout", { data: bagData(lines) });
  }, [lines]);
  // Visitor tracking: started typing their details, and filled them all in. What they type is never sent.
  const detailsTracked = useRef<{ started?: boolean; ready?: boolean }>({});
  const onDetailsInput = () => {
    if (detailsTracked.current.started) return;
    detailsTracked.current.started = true;
    track("checkout_details");
  };
  // Abandoned checkouts: once the number is a valid mobile, save name, number and city so we can
  // help on WhatsApp if the order isn't placed (said under the number box). Sent again only if they change.
  const contactSent = useRef("");
  const sendContact = useCallback(() => {
    const form = formRef.current;
    if (!form) return;
    const fd = new FormData(form);
    const phone = normalisePKMobile(String(fd.get("phone") ?? ""));
    if (!phone) return;
    const cityValue = String(fd.get("city") ?? "");
    const contact = {
      phone,
      name: String(fd.get("name") ?? "").trim().slice(0, 60),
      city: (cityValue === OTHER_CITY ? String(fd.get("otherCity") ?? "") : cityValue).trim().slice(0, 60),
    };
    const key = JSON.stringify(contact);
    if (key === contactSent.current) return;
    contactSent.current = key;
    track("checkout_contact", { data: contact });
  }, []);
  useEffect(() => {
    sendContact();
  }, [city, sendContact]);
  useEffect(() => {
    // Closing the tab straight from the number box never blurs it.
    window.addEventListener("pagehide", sendContact);
    return () => window.removeEventListener("pagehide", sendContact);
  }, [sendContact]);
  useEffect(() => {
    if (missing !== 0 || detailsTracked.current.ready || !detailsTracked.current.started) return;
    detailsTracked.current.ready = true;
    track("checkout_ready");
  }, [missing]);
  // Re-check once on load (the browser may have filled saved details in) and after a city change.
  useEffect(() => {
    recheck();
  }, [city, lines.length]);

  /** The Place order button and its note; rendered once per layout (bar or desktop column). */
  const submit = (where: "bar" | "side") => (
    <>
      <button
        type="submit"
        form="co-form"
        disabled={pending || !ready}
        aria-describedby={`co-submit-note-${where}`}
        className={buttonClass("dark", "xl", "w-full text-[16px]")}
      >
        {pending ? "Placing your order…" : `Place order · ${formatPKR(total)}`}
      </button>
      <p id={`co-submit-note-${where}`} className="m-0 text-center text-[13px] text-muted" aria-live="polite">
        {ready || pending
          ? "We'll confirm your order with you on WhatsApp before it ships."
          : missing > 0
            ? `Fill in ${missing === 1 ? "1 more detail" : `${missing} more details`} to place your order.`
            : "Fill in your details to place your order."}
      </p>
    </>
  );

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 px-5 py-20 text-center">
        <p className="m-0 text-[18px]">Your bag is empty.</p>
        <p className="m-0 text-[14px] text-muted">Add a bag first, then come back to check out.</p>
        <Link href="/collections/all" className={buttonClass("dark", "lg", "mt-2 px-8")}>
          Shop all bags
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto grid w-full max-w-[1200px] grid-cols-[minmax(0,1fr)_420px] items-start gap-x-16 px-10 pt-10 pb-20 mid:grid-cols-1 mid:px-6 phone:grid-cols-1 phone:px-0 phone:pt-0">
      {/* Phone: the summary bar sticks to the top of the screen (under the header when it shows). */}
      <div className="sticky top-[var(--hdr-offset,0px)] z-20 hidden border-b border-line bg-placeholder-2 transition-[top] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] phone:block">
        <button
          type="button"
          onClick={() => setShowSummary((s) => !s)}
          aria-expanded={showSummary}
          aria-controls="co-summary-phone"
          className="flex w-full cursor-pointer items-center justify-between border-none bg-transparent px-4 py-4 text-[15px] text-ink"
        >
          <span className="flex items-center gap-2">
            {showSummary ? "Hide order summary" : "Show order summary"}
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform duration-200 ${showSummary ? "rotate-180" : ""}`}>
              <path d="M6 9l6 6 6-6" />
            </svg>
          </span>
          <span className="font-bold tabular-nums">{formatPKR(total)}</span>
        </button>
        {showSummary && (
          <div id="co-summary-phone" className="max-h-[60dvh] overflow-y-auto overscroll-contain px-4 pt-1 pb-6">
            <Summary lines={lines} subtotal={subtotal} bad={state.unavailable} />
          </div>
        )}
      </div>

      <form
        ref={formRef}
        id="co-form"
        action={action}
        onInput={() => {
          recheck();
          onDetailsInput();
        }}
        onChange={recheck}
        onBlur={(e) => {
          const name = (e.target as unknown as { name?: string }).name;
          if (name && name !== "items" && name !== "website" && name !== "payment") checkField(name);
          if (name === "phone" || name === "name" || name === "otherCity") sendContact();
        }}
        noValidate
        onSubmit={(e) => {
          const fd = new FormData(e.currentTarget);
          const parsed = checkoutSchema.safeParse(Object.fromEntries(fd));
          if (!parsed.success) {
            e.preventDefault();
            const errs = fieldErrors(parsed.error);
            setClientErrors(errs);
            document.getElementById(`co-${Object.keys(errs)[0]}`)?.focus();
          } else setClientErrors(null);
        }}
        className="flex flex-col gap-9 phone:px-4 phone:pt-6"
      >
        <input type="hidden" name="items" value={JSON.stringify(lines.map((l) => ({ variantId: l.variantId, qty: l.qty })))} />
        {/* Honeypot: people never see it; bots fill it in. */}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

        <h1 className="m-0 text-[30px] leading-[1.05] font-extrabold uppercase phone:text-[24px]">Checkout</h1>

        <section className="flex flex-col gap-4" aria-labelledby="co-delivery">
          <h2 id="co-delivery" className={sectionTitle}>
            Delivery details
          </h2>
          <Field name="name" label="Full name" autoComplete="name" error={errors.name} />
          <Field
            name="phone"
            label="Mobile number (03XX XXXXXXX)"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            error={errors.phone}
            hint="We'll confirm your order on this number on WhatsApp. We keep it once you've typed it, so we can help if your order doesn't go through."
          />
          {/* The email and its offers box are one block, so the spacing around it matches the other fields. */}
          <div className="flex flex-col gap-[10px]">
            <Field name="email" label="Email (optional)" type="email" inputMode="email" autoComplete="email" error={errors.email} />
            {/* Ticked by default (owner's request). */}
            <label className="flex min-h-6 cursor-pointer items-center gap-[10px] text-[14px] leading-[1.4] text-ink">
              <input type="checkbox" name="emailOffers" defaultChecked className="m-0 size-4 flex-none cursor-pointer accent-[var(--ink)]" />
              Email me new offers and products
            </label>
          </div>
          <div className="flex flex-col gap-1">
            <div className="relative">
              <select
                id="co-city"
                name="city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                autoComplete="address-level2"
                aria-invalid={errors.city ? true : undefined}
                className="block w-full cursor-pointer appearance-none rounded-none border border-line-2 bg-paper px-4 pt-[22px] pb-[8px] text-[16px] text-ink outline-none focus:border-ink"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
                <option value={OTHER_CITY}>Other city</option>
              </select>
              <label htmlFor="co-city" className="pointer-events-none absolute top-[7px] left-4 text-[12px] text-muted">
                City
              </label>
              <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-muted">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </div>
            {errors.city && <p className="m-0 text-[13px] text-sale">{errors.city}</p>}
          </div>
          {city === OTHER_CITY && <Field name="otherCity" label="Your city" autoComplete="address-level2" error={errors.otherCity} />}
          <Field name="area" label="Area / society (e.g. DHA Phase 5)" autoComplete="address-level3" error={errors.area} />
          <Field
            name="address"
            label="Full address (e.g. House 24, Street 7, Block K)"
            autoComplete="street-address"
            error={errors.address}
          />
          <Field name="notes" label="Notes for us (optional)" textarea error={errors.notes} />
        </section>

        <section className="flex flex-col gap-3" aria-labelledby="co-shipping">
          <h2 id="co-shipping" className={sectionTitle}>
            Delivery
          </h2>
          <div className="flex items-center justify-between gap-4 border border-ink px-5 py-4">
            <span className="flex flex-col gap-1">
              <span className="text-[15px] font-semibold">Delivery across Pakistan</span>
              <span className="text-[13px] text-muted">
                {formatPKR(DELIVERY_CHARGE)}, free on orders of {formatPKR(FREE_DELIVERY_FROM)} or more.
              </span>
              <DeliveryEstimate className="text-[13px] text-ink" />
            </span>
            <span className="text-[15px] font-semibold whitespace-nowrap tabular-nums">{delivery ? formatPKR(delivery) : "Free"}
            </span>
          </div>
        </section>

        <section className="flex flex-col gap-3" aria-labelledby="co-payment">
          <h2 id="co-payment" className={sectionTitle}>
            Payment
          </h2>
          <label className="flex cursor-default items-center gap-4 border border-ink px-5 py-4">
            <input type="radio" name="payment" value="cod" checked readOnly className="size-[18px] accent-[var(--ink)]" />
            <span className="flex flex-col gap-1">
              <span className="text-[15px] font-semibold">Cash on delivery</span>
              <span className="text-[13px] text-muted">Pay in cash when your bag arrives.</span>
            </span>
          </label>
        </section>

        {state.error && (
          <p role="alert" className="m-0 border border-sale px-4 py-3 text-[14px] text-sale">
            {state.error}
          </p>
        )}

        {/* Phone and tablet: pinned to the bottom of the screen. Desktop: in the sticky summary column. */}
        <div className="sticky bottom-0 z-10 -mx-4 flex flex-col gap-2 border-t border-line bg-paper px-4 pt-4 pb-[max(16px,env(safe-area-inset-bottom))] desk:mx-0 desk:px-0 min-[1024px]:hidden">
          {submit("bar")}
        </div>
      </form>

      {/* Desktop: summary column */}
      <aside aria-label="Order summary" className="sticky top-[calc(var(--hdr-offset,0px)+24px)] border-l border-line pl-10 phone:hidden mid:static mid:border-l-0 mid:border-t mid:pt-8 mid:pl-0 mid:row-start-1 mid:mb-8">
        <h2 className={`${sectionTitle} mb-6`}>Your order</h2>
        <Summary lines={lines} subtotal={subtotal} bad={state.unavailable} scrollList />
        {/* Desktop: the Place order button lives here, so it stays in view with the total. */}
        <div className="mt-6 hidden flex-col gap-2 min-[1024px]:flex">{submit("side")}</div>
      </aside>
    </div>
  );
}
