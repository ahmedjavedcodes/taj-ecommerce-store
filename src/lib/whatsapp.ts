import { formatPKR } from "./format";
import { site } from "./site";

/**
 * WhatsApp links (SPEC.md 8.4): https://wa.me/<number>?text=<text>.
 * null until the number is set ([YOUR WHATSAPP]), so buttons can say so instead of guessing.
 */
export function waLink(text: string): string | null {
  return site.whatsapp ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}` : null;
}

type Line = { name: string; colour: string; price: number; qty: number };

const lineText = (l: Line) => `${l.qty} × ${l.name}${l.colour ? ` (${l.colour})` : ""} ${formatPKR(l.price * l.qty)}`;

/** "Order on WhatsApp" from the bag drawer: no order is created in the database. */
export function bagMessage(lines: Line[], subtotal: number, delivery = 0): string {
  return [
    "Hi TAJ,",
    ...lines.map(lineText),
    `Subtotal: ${formatPKR(subtotal)}`,
    `Delivery: ${delivery ? formatPKR(delivery) : "Free"}`,
    `Total: ${formatPKR(subtotal + delivery)}`,
    "I'd like to order these. Cash on delivery.",
  ].join("\n");
}
