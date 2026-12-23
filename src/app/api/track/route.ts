import { createAdminClient } from "@/lib/supabase/admin";
import { normalisePKMobile } from "@/lib/validation";

/**
 * Receives visitor events from src/lib/track.ts and stores them (supabase/migrations/0005).
 * The browser only says what happened; the step reached, source, device and location are
 * worked out here, so a visitor can't fake them. Bots and crawlers are ignored.
 */

const TYPES: Record<string, number> = {
  page: 1,
  leave: 1,
  view_product: 2,
  add_to_bag: 3,
  remove_from_bag: 3,
  checkout: 4,
  checkout_details: 5,
  checkout_ready: 5,
  checkout_contact: 5,
  order: 6,
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BOT = /bot|crawl|spider|slurp|facebookexternalhit|meta-externalagent|headless|lighthouse|preview|curl|wget|python|axios|node-fetch|monitor|vercel-screenshot/i;

const str = (v: unknown, max: number) => (typeof v === "string" && v ? v.slice(0, max) : null);

export async function POST(request: Request) {
  const ua = request.headers.get("user-agent") ?? "";
  if (!ua || BOT.test(ua)) return new Response(null, { status: 204 });

  const raw = await request.text();
  if (raw.length > 8000) return new Response(null, { status: 413 });
  let b: Record<string, unknown>;
  try {
    b = JSON.parse(raw);
  } catch {
    return new Response(null, { status: 400 });
  }

  const type = String(b.type ?? "");
  if (!(type in TYPES) || !UUID.test(String(b.visitId)) || !UUID.test(String(b.visitorId))) {
    return new Response(null, { status: 400 });
  }

  const data = type === "checkout_contact" ? cleanContact(b.data) : cleanData(b.data);
  if (type === "checkout_contact" && !data) return new Response(null, { status: 400 });
  const landing = str(b.landing, 500) ?? "";
  const referrer = str(b.referrer, 500);
  const params = new URLSearchParams(landing.split("?")[1] ?? "");

  const { error } = await createAdminClient().rpc("track_event", {
    p_visit_id: b.visitId,
    p_visitor_id: b.visitorId,
    p_type: type,
    p_path: str(b.path, 300),
    p_product_slug: str(b.product, 120),
    p_data: data,
    p_stage: TYPES[type],
    p_meta: {
      referrer: referrer && !isOwnSite(referrer, request) ? referrer : null,
      source: sourceOf(params, referrer, ua, request),
      utm_campaign: str(params.get("utm_campaign"), 120),
      device: deviceOf(ua),
      browser: browserOf(ua),
      ...locationOf(request.headers),
    },
  });
  if (error) console.error("track_event failed:", error.message);
  return new Response(null, { status: 204 });
}

/**
 * Abandoned-checkout contact: a valid Pakistani mobile (stored as 03XXXXXXXXX, like orders),
 * and the name and city if given. Anything else is dropped.
 */
function cleanContact(d: unknown) {
  if (!d || typeof d !== "object") return null;
  const o = d as Record<string, unknown>;
  const mobile = typeof o.phone === "string" ? normalisePKMobile(o.phone) : null;
  if (!mobile) return null;
  const out: Record<string, string> = { phone: `0${mobile.slice(3)}` };
  const name = str(typeof o.name === "string" ? o.name.trim() : null, 60);
  if (name && name.length >= 2) out.name = name;
  const city = str(typeof o.city === "string" ? o.city.trim() : null, 60);
  if (city) out.city = city;
  return out;
}

/** Keeps only the fields the dashboard uses, with sane sizes. */
function cleanData(d: unknown) {
  if (!d || typeof d !== "object") return null;
  const o = d as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  if (Array.isArray(o.bag)) {
    out.bag = o.bag.slice(0, 30).map((l: Record<string, unknown>) => ({
      slug: str(l?.slug, 120),
      name: str(l?.name, 120),
      colour: str(l?.colour, 60),
      price: Math.max(0, Math.round(Number(l?.price) || 0)),
      qty: Math.max(0, Math.min(99, Math.round(Number(l?.qty) || 0))),
    }));
  }
  if (o.bag_value !== undefined) out.bag_value = Math.max(0, Math.min(10_000_000, Math.round(Number(o.bag_value) || 0)));
  if (typeof o.order_id === "string" && UUID.test(o.order_id)) out.order_id = o.order_id;
  for (const k of ["name", "colour"] as const) if (o[k] !== undefined) out[k] = str(o[k], 120);
  if (o.price !== undefined) out.price = Math.max(0, Math.round(Number(o.price) || 0));
  if (o.seconds !== undefined) out.seconds = Math.max(0, Math.min(86_400, Math.round(Number(o.seconds) || 0)));
  return Object.keys(out).length ? out : null;
}

function isOwnSite(referrer: string, request: Request) {
  try {
    return new URL(referrer).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

/** Where the visit came from: ad tags first, then the referring site, then the in-app browser. */
function sourceOf(params: URLSearchParams, referrer: string | null, ua: string, request: Request) {
  const utm = params.get("utm_source");
  if (utm) return utm.toLowerCase().slice(0, 40);
  if (params.has("fbclid")) return /Instagram/i.test(ua) ? "instagram" : "facebook";
  if (params.has("ttclid")) return "tiktok";
  if (params.has("gclid") || params.has("gbraid") || params.has("wbraid")) return "google ads";
  if (referrer && !isOwnSite(referrer, request)) {
    try {
      const host = new URL(referrer).hostname.replace(/^www\.|^m\.|^l\.|^lm\./, "");
      if (/instagram/.test(host)) return "instagram";
      if (/facebook|fb\.com|messenger/.test(host)) return "facebook";
      if (/tiktok/.test(host)) return "tiktok";
      if (/whatsapp|wa\.me/.test(host)) return "whatsapp";
      if (/google\./.test(host)) return "google";
      if (/bing|yahoo|duckduckgo/.test(host)) return "search";
      if (/youtube/.test(host)) return "youtube";
      if (/pinterest/.test(host)) return "pinterest";
      return host.slice(0, 60);
    } catch {}
  }
  // Instagram and TikTok's in-app browsers often send no referrer.
  if (/Instagram/i.test(ua)) return "instagram";
  if (/FBAN|FBAV|FB_IAB/i.test(ua)) return "facebook";
  if (/musical_ly|BytedanceWebview|TikTok/i.test(ua)) return "tiktok";
  return "direct";
}

function deviceOf(ua: string) {
  if (/iPad|Tablet|(Android(?!.*Mobile))/i.test(ua)) return "tablet";
  if (/Mobi|iPhone|Android/i.test(ua)) return "phone";
  return "desktop";
}

function browserOf(ua: string) {
  if (/Instagram/i.test(ua)) return "Instagram app";
  if (/FBAN|FBAV|FB_IAB/i.test(ua)) return "Facebook app";
  if (/musical_ly|BytedanceWebview|TikTok/i.test(ua)) return "TikTok app";
  const os = /iPhone|iPad/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Mac OS/.test(ua) ? "Mac" : /Windows/.test(ua) ? "Windows" : "";
  const br = /Edg\//.test(ua)
    ? "Edge"
    : /SamsungBrowser/.test(ua)
      ? "Samsung Internet"
      : /CriOS|Chrome\//.test(ua)
        ? "Chrome"
        : /FxiOS|Firefox\//.test(ua)
          ? "Firefox"
          : /Safari\//.test(ua)
            ? "Safari"
            : "Other";
  return os ? `${br} · ${os}` : br;
}

/** City and country from the host's IP lookup headers (Vercel or Cloudflare). The IP itself is never stored. */
function locationOf(h: Headers) {
  const dec = (v: string | null) => {
    if (!v) return null;
    try {
      return decodeURIComponent(v).slice(0, 80);
    } catch {
      return v.slice(0, 80);
    }
  };
  return {
    city: dec(h.get("x-vercel-ip-city") ?? h.get("cf-ipcity")),
    country: dec(h.get("x-vercel-ip-country") ?? h.get("cf-ipcountry")),
  };
}
