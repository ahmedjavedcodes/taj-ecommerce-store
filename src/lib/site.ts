/**
 * Store-wide settings. Anything here that is a promise to buyers stays null
 * until Ahmed confirms it (PROJECT.md section 2: only confirmed promises).
 */
export const site = {
  name: "TAJ",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  city: "Lahore",
  /** Digits only, international format, e.g. 923001234567. Empty hides WhatsApp buttons. */
  whatsapp: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, ""),
  /** Delivery charge in PKR. null = not decided yet, so checkout says it is confirmed on the call. */
  deliveryPkr: null as number | null,
};

export const pkr = (n: number) => `Rs ${n.toLocaleString("en-PK")}`;

export function whatsappLink(text: string) {
  return site.whatsapp ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}` : null;
}
