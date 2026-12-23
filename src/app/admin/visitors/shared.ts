import { allProducts } from "@/lib/products";

/** Shared by the visitors list and the single-visit page. */

export type VisitRow = {
  id: string;
  visitor_id: string;
  started_at: string;
  last_seen_at: string;
  landing_path: string | null;
  referrer: string | null;
  source: string | null;
  utm_campaign: string | null;
  device: string | null;
  browser: string | null;
  city: string | null;
  country: string | null;
  pages: number;
  last_path: string | null;
  stage: number;
  bag: { slug: string; name: string; colour: string; price: number; qty: number }[] | null;
  bag_value: number | null;
  order_id: string | null;
  is_returning: boolean;
  contact_name: string | null;
  contact_phone: string | null;
  contact_city: string | null;
  contact_at: string | null;
  followed_up_at: string | null;
  orders: { order_no: number; customer_name: string; city: string; total_pkr: number; status: string } | null;
};

export const VISIT_COLUMNS =
  "id,visitor_id,started_at,last_seen_at,landing_path,referrer,source,utm_campaign,device,browser,city,country,pages,last_path,stage,bag,bag_value,order_id,is_returning,contact_name,contact_phone,contact_city,contact_at,followed_up_at,orders(order_no,customer_name,city,total_pkr,status)";

export const TZ = "Asia/Karachi";

/** The time of this request. Admin pages render once per request on the server, so this is stable. */
export const requestTime = () => Date.now();
const LIVE_MS = 5 * 60 * 1000;
const GONE_MS = 30 * 60 * 1000;

export const pkr = (n: number | null | undefined) => `Rs ${(n ?? 0).toLocaleString("en-PK")}`;

export function time(iso: string) {
  return new Date(iso).toLocaleString("en-GB", { timeZone: TZ, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function clock(iso: string) {
  return new Date(iso).toLocaleTimeString("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export function ago(iso: string, now: number) {
  const s = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
}

export function duration(fromIso: string, toIso: string) {
  const s = Math.max(0, Math.round((new Date(toIso).getTime() - new Date(fromIso).getTime()) / 1000));
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m ${s % 60}s`;
  return `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`;
}

const names = new Map(allProducts().map((p) => [p.slug, p.name]));
export const productName = (slug: string | null | undefined) => (slug ? (names.get(slug) ?? slug) : "");

/** A page address in words: "Home", "Checkout", the bag's name… */
export function pageName(path: string | null | undefined) {
  if (!path) return "-";
  if (path === "/") return "Home";
  if (path === "/checkout") return "Checkout";
  if (path === "/favourites") return "Favourites";
  if (path.startsWith("/order/")) return "Order confirmation";
  const product = path.match(/^\/products\/([^/]+)/);
  if (product) return productName(product[1]);
  const coll = path.match(/^\/collections\/([^/]+)/);
  if (coll) return `Collection: ${coll[1].replace(/-/g, " ")}`;
  return path;
}

export type Status = { label: string; tone: "won" | "live" | "lost" | "warm" | "cold" };

/** What happened in the visit, in a few words. */
export function statusOf(v: Pick<VisitRow, "stage" | "last_seen_at" | "orders" | "order_id">, now: number): Status {
  if (v.stage >= 6) return { label: v.orders ? `Ordered #${v.orders.order_no}` : "Ordered", tone: "won" };
  const idle = now - new Date(v.last_seen_at).getTime();
  if (idle < LIVE_MS) return { label: "On the site now", tone: "live" };
  const still = idle < GONE_MS;
  if (v.stage === 5) return { label: still ? "At checkout, details filled" : "Left at checkout, details filled", tone: "lost" };
  if (v.stage === 4) return { label: still ? "At checkout" : "Left at checkout", tone: "lost" };
  if (v.stage === 3) return { label: "Left with items in bag", tone: "warm" };
  if (v.stage === 2) return { label: "Looked at bags", tone: "cold" };
  return { label: "Browsed", tone: "cold" };
}

export const TONE: Record<Status["tone"], string> = {
  won: "bg-[#1f6f43] text-white",
  live: "bg-[#1d4ed8] text-white",
  lost: "bg-burgundy text-ivory",
  warm: "bg-[#b45309] text-white",
  cold: "bg-ivory-deep text-ink",
};

export const STAGES = ["Visited", "Viewed a bag", "Added to bag", "Reached checkout", "Filled details", "Ordered"];

/** Time windows for the dashboard, in Pakistan time. */
export const RANGES = { today: "Today", yesterday: "Yesterday", "7d": "Last 7 days", "30d": "Last 30 days" } as const;
export type Range = keyof typeof RANGES;

export function rangeBounds(range: Range, now: number) {
  // Midnight today in Pakistan (UTC+5, no daylight saving).
  const offset = 5 * 3600 * 1000;
  const midnight = Math.floor((now + offset) / 86_400_000) * 86_400_000 - offset;
  const day = 86_400_000;
  const to = range === "yesterday" ? midnight : now + 60_000;
  const from =
    range === "today" ? midnight : range === "yesterday" ? midnight - day : range === "7d" ? midnight - 6 * day : midnight - 29 * day;
  return { from: new Date(from).toISOString(), to: new Date(to).toISOString() };
}

/** 0300 1234567 */
export const phoneText = (p: string) => `${p.slice(0, 4)} ${p.slice(4)}`;

/** A WhatsApp chat with a shopper who left at checkout, with a message ready to send (editable before sending). */
export function followUpLink(v: Pick<VisitRow, "contact_phone" | "contact_name" | "bag">) {
  if (!v.contact_phone) return null;
  const first = v.contact_name?.split(" ")[0];
  const items = (v.bag ?? []).map((l) => (l.colour ? `${l.name} (${l.colour})` : l.name));
  const what = items.length ? `the ${items.join(", ")}` : "your order";
  const text =
    `Assalam o Alaikum${first ? ` ${first}` : ""}, this is TAJ. ` +
    `We saw you were ordering ${what} on our website but it didn't go through. ` +
    `Can we help you place it? We can take your order right here on WhatsApp.`;
  return `https://wa.me/92${v.contact_phone.slice(1)}?text=${encodeURIComponent(text)}`;
}

/** Orders placed later with the same number, so a shopper who came back and bought isn't chased. */
export async function laterOrders(
  supabase: { from: (t: "orders") => any }, // eslint-disable-line @typescript-eslint/no-explicit-any
  visits: Pick<VisitRow, "contact_phone">[],
) {
  const phones = [...new Set(visits.map((v) => v.contact_phone).filter(Boolean))] as string[];
  if (phones.length === 0) return new Map<string, { order_no: number; created_at: string }[]>();
  const { data } = await supabase.from("orders").select("phone,order_no,created_at").in("phone", phones);
  const map = new Map<string, { order_no: number; created_at: string }[]>();
  for (const o of (data ?? []) as { phone: string; order_no: number; created_at: string }[]) {
    map.set(o.phone, [...(map.get(o.phone) ?? []), o]);
  }
  return map;
}

export function orderedLater(
  v: Pick<VisitRow, "contact_phone" | "started_at" | "order_id">,
  orders: Map<string, { order_no: number; created_at: string }[]>,
) {
  if (v.order_id || !v.contact_phone) return null;
  return (orders.get(v.contact_phone) ?? []).find((o) => o.created_at > v.started_at) ?? null;
}
