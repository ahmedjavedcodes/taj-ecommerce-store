/**
 * Our own visitor tracking, shown in /admin/visitors. Separate from the ad pixels (pixels.ts):
 * this data stays in our database and is never shared.
 *
 * Anonymous: a random visitor ID in localStorage, and a visit ID that changes after 30 minutes
 * without activity. The one exception is checkout: once a valid mobile number is typed, the name,
 * number and city are saved ("checkout_contact") so TAJ can follow up if the order isn't placed.
 * The checkout page says so under the number box. Addresses and notes are never sent.
 * Staff are skipped: opening /admin marks the browser (see NoTrack in the admin layout).
 */

export type TrackType =
  | "page"
  | "view_product"
  | "add_to_bag"
  | "remove_from_bag"
  | "checkout"
  | "checkout_details"
  | "checkout_ready"
  | "checkout_contact"
  | "order"
  | "leave";

/** A bag line as stored with a visit. */
export type TrackedLine = { slug: string; name: string; colour: string; price: number; qty: number };

const VISITOR_KEY = "taj-vid";
const VISIT_KEY = "taj-visit";
export const NO_TRACK_KEY = "taj-no-track";
const VISIT_GAP_MS = 30 * 60 * 1000;

type Visit = { id: string; last: number; landing: string; referrer: string };

const uuid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) =>
        (+c ^ (Math.random() * 256) & (15 >> (+c / 4))).toString(16),
      );

function ids(): { visitorId: string; visit: Visit } | null {
  try {
    if (localStorage.getItem(NO_TRACK_KEY)) return null;
    let visitorId = localStorage.getItem(VISITOR_KEY);
    if (!visitorId) {
      visitorId = uuid();
      localStorage.setItem(VISITOR_KEY, visitorId);
    }
    const now = Date.now();
    let visit: Visit | null = null;
    try {
      visit = JSON.parse(localStorage.getItem(VISIT_KEY) || "null");
    } catch {}
    if (!visit || typeof visit.id !== "string" || now - visit.last > VISIT_GAP_MS) {
      // A new visit remembers where it came from: the first page's address (with any ad tags) and the referring site.
      visit = { id: uuid(), last: now, landing: location.pathname + location.search, referrer: document.referrer };
    }
    visit.last = now;
    localStorage.setItem(VISIT_KEY, JSON.stringify(visit));
    return { visitorId, visit };
  } catch {
    return null; // Private mode or storage blocked: skip tracking, never break the store.
  }
}

export function track(type: TrackType, opts: { product?: string; data?: Record<string, unknown> } = {}) {
  if (typeof window === "undefined") return;
  const id = ids();
  if (!id) return;
  const body = JSON.stringify({
    visitId: id.visit.id,
    visitorId: id.visitorId,
    type,
    path: location.pathname,
    product: opts.product,
    data: opts.data,
    landing: id.visit.landing,
    referrer: id.visit.referrer,
  });
  try {
    // sendBeacon still delivers when the tab is closing (the "leave" event).
    if (navigator.sendBeacon?.("/api/track", new Blob([body], { type: "application/json" }))) return;
  } catch {}
  fetch("/api/track", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } }).catch(
    () => {},
  );
}

/** The bag as stored with a visit, and its value. */
export function bagData(lines: TrackedLine[]) {
  return {
    bag: lines.map(({ slug, name, colour, price, qty }) => ({ slug, name, colour, price, qty })),
    bag_value: lines.reduce((n, l) => n + l.price * l.qty, 0),
  };
}
