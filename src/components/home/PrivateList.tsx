"use client";
import { useState } from "react";
import { kicker } from "@/components/ui/styles";

/** Pakistani mobile: 03XXXXXXXXX, 923XXXXXXXXX or +923XXXXXXXXX, spaces and dashes allowed. */
const PK_MOBILE = /^(?:\+?92|0)3\d{9}$/;

/**
 * "See it first": join the WhatsApp drop list.
 * There is no list storage yet, so joining opens a WhatsApp chat with the number filled in.
 */
export function PrivateList({ whatsappNumber }: { whatsappNumber: string }) {
  const [error, setError] = useState<string | null>(null);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const raw = String(new FormData(e.currentTarget).get("phone") ?? "");
    const phone = raw.replace(/[\s-]/g, "");
    if (!PK_MOBILE.test(phone)) {
      setError("Please enter a mobile number like 0300 1234567.");
      return;
    }
    if (!whatsappNumber) {
      setError("The private list opens soon. Please check back.");
      return;
    }
    setError(null);
    const text = `Hello TAJ, please add me to the private list. My WhatsApp number is ${phone}.`;
    window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };

  return (
    <section data-reveal className="flex flex-col items-center gap-[18px] bg-ivory-warm px-6 py-[88px] text-center">
      <p className={kicker}>The Private List</p>
      <h2 className="m-0 text-[clamp(32px,4vw,52px)] leading-none font-extrabold uppercase">See it first</h2>
      <p className="m-0 max-w-[520px] text-[17px] leading-[1.6] text-body-warm">
        Every new collection, sent straight to your WhatsApp the moment it lands. No spam, ever.
      </p>
      <form
        onSubmit={onSubmit}
        noValidate
        aria-label="Join the drop list"
        className="mt-[10px] flex w-full max-w-[560px] flex-wrap justify-center gap-[10px]"
      >
        <label htmlFor="wa-num" className="sr-only">
          WhatsApp number
        </label>
        <input
          id="wa-num"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="03XX XXXXXXX"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "wa-num-error" : undefined}
          className="box-border h-14 flex-[1_1_260px] border border-ink bg-paper px-[18px] text-[16px]"
        />
        <button
          type="submit"
          className="h-14 cursor-pointer border-none bg-ink px-[30px] text-[14px] font-semibold tracking-[0.14em] text-paper uppercase"
        >
          Join the Private List
        </button>
      </form>
      {error && (
        <p id="wa-num-error" role="alert" className="m-0 text-[14px] text-sale">
          {error}
        </p>
      )}
    </section>
  );
}
