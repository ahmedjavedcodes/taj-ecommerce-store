/**
 * Ad and analytics pixels: Meta (Facebook / Instagram), TikTok and Google Analytics 4.
 *
 * Each one is switched on by its ID in the environment; a missing ID means that pixel's script is
 * never loaded and its calls do nothing. Store code only calls the helpers below, never fbq/ttq/gtag
 * directly, so every platform gets the same events with the same numbers and nothing is sent twice.
 *
 * Events (the standard e-commerce set):
 *   page view        every page, including client-side page changes (see Pixels.tsx)
 *   view product     product page opened, or another colour picked there
 *   add to bag       from the product page, product card, quick view or the bag's suggestions
 *   start checkout   checkout page opened with something in the bag
 *   purchase         order placed (thank-you page, once per order)
 *
 * Each event carries an event ID (the order ID for purchases) so a later server-side
 * connection (Meta Conversions API / TikTok Events API) can be matched to it and not counted twice.
 */

export const PIXEL_IDS = {
  meta: process.env.NEXT_PUBLIC_META_PIXEL_ID || "",
  tiktok: process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID || "",
  ga4: process.env.NEXT_PUBLIC_GA4_ID || "",
};

export const CURRENCY = "PKR";

/** One bag line as the pixels see it. */
export type PixelItem = { id: string; name: string; price: number; qty: number; colour?: string };

type Fn = (...args: unknown[]) => void;
type PixelWindow = Window & { fbq?: Fn; ttq?: { track: Fn; page: Fn }; gtag?: Fn };

function w(): PixelWindow | null {
  return typeof window === "undefined" ? null : (window as PixelWindow);
}

const newEventId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;

/**
 * Runs `fn` once the pixel's start-up code has run (`ready` true). The scripts load just after the
 * page becomes interactive, so an event fired on landing (a product page, the thank-you page) waits
 * for them instead of being lost. Gives up after about 15 seconds (an ad blocker, for example).
 */
function whenReady(ready: (win: PixelWindow) => boolean, fn: (win: PixelWindow) => void, tries = 60) {
  const win = w();
  if (!win) return;
  if (ready(win)) {
    try {
      fn(win);
    } catch {}
  } else if (tries > 0) {
    setTimeout(() => whenReady(ready, fn, tries - 1), 250);
  }
}

const metaReady = (win: PixelWindow) => typeof win.fbq === "function";
const tiktokReady = (win: PixelWindow) => typeof win.ttq?.track === "function";
const gaReady = (win: PixelWindow) => typeof win.gtag === "function";

/** Sends one event to every pixel that is switched on. A failing pixel never breaks the store. */
function send(
  meta: [string, Record<string, unknown>] | null,
  tiktok: [string, Record<string, unknown>] | null,
  ga4: [string, Record<string, unknown>] | null,
  eventId = newEventId(),
) {
  if (meta && PIXEL_IDS.meta) whenReady(metaReady, (win) => win.fbq!("track", meta[0], meta[1], { eventID: eventId }));
  if (tiktok && PIXEL_IDS.tiktok) whenReady(tiktokReady, (win) => win.ttq!.track(tiktok[0], tiktok[1], { event_id: eventId }));
  if (ga4 && PIXEL_IDS.ga4) whenReady(gaReady, (win) => win.gtag!("event", ga4[0], ga4[1]));
}

const value = (items: PixelItem[]) => items.reduce((n, i) => n + i.price * i.qty, 0);

const metaData = (items: PixelItem[], total = value(items)) => ({
  content_type: "product",
  content_ids: items.map((i) => i.id),
  contents: items.map((i) => ({ id: i.id, quantity: i.qty, item_price: i.price })),
  num_items: items.reduce((n, i) => n + i.qty, 0),
  value: total,
  currency: CURRENCY,
});

const tiktokData = (items: PixelItem[], total = value(items)) => ({
  contents: items.map((i) => ({ content_id: i.id, content_type: "product", content_name: i.name, quantity: i.qty, price: i.price })),
  value: total,
  currency: CURRENCY,
});

const gaData = (items: PixelItem[], total = value(items)) => ({
  currency: CURRENCY,
  value: total,
  items: items.map((i) => ({ item_id: i.id, item_name: i.name, item_variant: i.colour, price: i.price, quantity: i.qty })),
});

/**
 * Page view for client-side page changes. The first page view is sent by each pixel's own
 * start-up code in Pixels.tsx. GA4 counts page changes itself (enhanced measurement), so it is left out.
 */
export function trackPageView() {
  if (PIXEL_IDS.meta) whenReady(metaReady, (win) => win.fbq!("track", "PageView"));
  if (PIXEL_IDS.tiktok) whenReady(tiktokReady, (win) => win.ttq!.page());
}

export function trackViewProduct(item: Omit<PixelItem, "qty">) {
  const items = [{ ...item, qty: 1 }];
  send(
    ["ViewContent", { ...metaData(items), content_name: item.name }],
    ["ViewContent", tiktokData(items)],
    ["view_item", gaData(items)],
  );
}

export function trackAddToBag(item: PixelItem) {
  const items = [item];
  send(
    ["AddToCart", { ...metaData(items), content_name: item.name }],
    ["AddToCart", tiktokData(items)],
    ["add_to_cart", gaData(items)],
  );
}

export function trackStartCheckout(items: PixelItem[]) {
  if (items.length === 0) return;
  send(["InitiateCheckout", metaData(items)], ["InitiateCheckout", tiktokData(items)], ["begin_checkout", gaData(items)]);
}

/** `total` is what the buyer pays, delivery included. The order ID doubles as the event ID. */
export function trackPurchase(orderId: string, orderNo: string | number, items: PixelItem[], total: number) {
  send(
    ["Purchase", metaData(items, total)],
    ["CompletePayment", tiktokData(items, total)],
    ["purchase", { ...gaData(items, total), transaction_id: String(orderNo) }],
    orderId,
  );
}
