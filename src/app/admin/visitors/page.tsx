import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { AutoRefresh } from "./AutoRefresh";
import { FollowUp } from "./FollowUp";
import {
  RANGES,
  STAGES,
  TONE,
  VISIT_COLUMNS,
  ago,
  followUpLink,
  laterOrders,
  orderedLater,
  phoneText,
  pageName,
  pkr,
  productName,
  rangeBounds,
  requestTime,
  statusOf,
  time,
  type Range,
  type VisitRow,
} from "./shared";

type Summary = {
  visits: number;
  visitors: number;
  returning: number;
  viewed: number;
  added: number;
  checkout: number;
  details: number;
  ordered: number;
  abandoned_value: number;
  abandoned_with_phone: number;
  to_message: number;
  sources: { source: string; visits: number; added: number; ordered: number }[];
  devices: { device: string; visits: number }[];
  products: { slug: string; views: number; adds: number }[];
};

const SHOW = {
  all: "All visits",
  live: "On the site now",
  to_message: "To message",
  checkout: "Left at checkout",
  bag: "Left with bag",
  ordered: "Ordered",
} as const;
type Show = keyof typeof SHOW;

const PER_PAGE = 50;

/**
 * Visitors (supabase/migrations/0005, src/lib/track.ts): how many people came, how far they got,
 * where they came from, and each visit, newest first. Click a visit to see everything they did.
 */
export default async function Visitors({
  searchParams,
}: {
  searchParams: Promise<{ range?: string; show?: string; page?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const sp = await searchParams;
  const range: Range = sp.range && sp.range in RANGES ? (sp.range as Range) : "today";
  const show: Show = sp.show && sp.show in SHOW ? (sp.show as Show) : "all";
  const page = Math.max(1, Number(sp.page) || 1);
  const now = requestTime();
  const { from, to } = rangeBounds(range, now);
  const liveSince = new Date(now - 5 * 60_000).toISOString();
  const goneBefore = new Date(now - 30 * 60_000).toISOString();

  let list = supabase.from("visits").select(VISIT_COLUMNS, { count: "exact" });
  if (show === "live") list = list.gte("last_seen_at", liveSince);
  else list = list.gte("started_at", from).lt("started_at", to);
  if (show === "checkout") list = list.in("stage", [4, 5]).is("order_id", null).lt("last_seen_at", goneBefore);
  if (show === "to_message") {
    list = list.in("stage", [4, 5]).is("order_id", null).lt("last_seen_at", goneBefore).not("contact_phone", "is", null).is("followed_up_at", null);
  }
  if (show === "bag") list = list.eq("stage", 3).lt("last_seen_at", goneBefore);
  if (show === "ordered") list = list.gte("stage", 6);

  const [{ data: summary, error: summaryError }, { data: rows, count }, { count: liveCount }] = await Promise.all([
    supabase.rpc("visit_summary", { p_from: from, p_to: to }),
    list.order("last_seen_at", { ascending: false }).range((page - 1) * PER_PAGE, page * PER_PAGE - 1),
    supabase.from("visits").select("id", { count: "exact", head: true }).gte("last_seen_at", liveSince),
  ]);

  if (summaryError) {
    return (
      <main className="mx-auto w-full max-w-6xl px-6 py-8">
        <h1 className="text-3xl">Visitors</h1>
        <p className="mt-4 border border-burgundy px-3 py-2">
          Visitor tracking isn&apos;t set up in the database yet. Run supabase/migrations/0005_visitor_tracking.sql in the
          Supabase SQL editor, then reload this page.
        </p>
      </main>
    );
  }

  const s = summary as Summary;
  const visits = (rows ?? []) as unknown as VisitRow[];
  const later = await laterOrders(supabase, visits);
  const funnel = [s.visits, s.viewed, s.added, s.checkout, s.details, s.ordered];
  const pct = (n: number, of: number) => (of ? `${Math.round((n / of) * 100)}%` : "-");
  const href = (o: { range?: Range; show?: Show; page?: number }) => {
    const q = new URLSearchParams();
    const r = o.range ?? range;
    const sh = o.show ?? show;
    if (r !== "today") q.set("range", r);
    if (sh !== "all") q.set("show", sh);
    if (o.page && o.page > 1) q.set("page", String(o.page));
    const str = q.toString();
    return `/admin/visitors${str ? `?${str}` : ""}`;
  };
  const pages = Math.max(1, Math.ceil((count ?? 0) / PER_PAGE));

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-8">
      <AutoRefresh />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">Visitors</h1>
        <Link href={href({ show: "live", page: 1 })} className="flex items-center gap-2 text-sm">
          <span className={`inline-block size-2.5 rounded-full ${liveCount ? "animate-pulse bg-[#1d4ed8]" : "bg-hairline"}`} />
          <strong>{liveCount ?? 0}</strong> on the site now
        </Link>
      </div>

      <nav className="mb-6 flex flex-wrap gap-2 text-sm">
        {(Object.keys(RANGES) as Range[]).map((r) => (
          <Link
            key={r}
            href={href({ range: r, page: 1 })}
            className={`border px-3 py-1 ${range === r ? "border-burgundy bg-burgundy text-ivory" : "border-hairline"}`}
          >
            {RANGES[r]}
          </Link>
        ))}
      </nav>

      {/* How far visitors got: each step with its count and share of all visits. */}
      <section className="mb-8 grid grid-cols-2 gap-px border border-hairline bg-hairline md:grid-cols-6">
        {STAGES.map((label, i) => (
          <div key={label} className="bg-paper p-4">
            <p className="m-0 text-xs uppercase tracking-wide opacity-60">{label}</p>
            <p className="m-0 mt-1 text-2xl tabular-nums">{funnel[i]}</p>
            <p className="m-0 mt-1 text-xs opacity-60">{i === 0 ? `${s.visitors} people` : `${pct(funnel[i], s.visits)} of visits`}</p>
            <div className="mt-2 h-1 bg-ivory-deep">
              <div className="h-1 bg-burgundy" style={{ width: s.visits ? `${(funnel[i] / s.visits) * 100}%` : 0 }} />
            </div>
          </div>
        ))}
      </section>

      <section className="mb-8 grid gap-6 md:grid-cols-3">
        <div className="border border-hairline p-4">
          <h2 className="mb-3 text-lg">Missed sales</h2>
          {s.to_message > 0 && (
            <Link href={href({ show: "to_message", page: 1 })} className="mb-4 block bg-burgundy px-3 py-2 text-ivory">
              <strong>{s.to_message}</strong> {s.to_message === 1 ? "shopper" : "shoppers"} left a number at checkout. Message them →
            </Link>
          )}
          <p className="m-0 text-2xl tabular-nums">{pkr(s.abandoned_value)}</p>
          <p className="m-0 mt-1 text-sm opacity-70">
            in bags left at checkout{s.abandoned_with_phone ? `, ${s.abandoned_with_phone} with a number` : ""}.{" "}
            <Link href={href({ show: "checkout", page: 1 })} className="underline">
              See them
            </Link>
          </p>
          <p className="m-0 mt-4 text-sm opacity-70">
            {s.returning} of {s.visits} visits were from people who had been before.
          </p>
          <p className="m-0 mt-1 text-sm opacity-70">
            {s.devices.map((d) => `${d.device} ${pct(d.visits, s.visits)}`).join(" · ") || "No visits yet"}
          </p>
        </div>

        <div className="border border-hairline p-4">
          <h2 className="mb-3 text-lg">Where they came from</h2>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="opacity-60">
                <th className="pb-1 font-normal">Source</th>
                <th className="pb-1 text-right font-normal">Visits</th>
                <th className="pb-1 text-right font-normal">Added</th>
                <th className="pb-1 text-right font-normal">Ordered</th>
              </tr>
            </thead>
            <tbody>
              {s.sources.slice(0, 8).map((r) => (
                <tr key={r.source} className="border-t border-hairline">
                  <td className="py-1 capitalize">{r.source}</td>
                  <td className="py-1 text-right tabular-nums">{r.visits}</td>
                  <td className="py-1 text-right tabular-nums">{r.added}</td>
                  <td className="py-1 text-right tabular-nums">{r.ordered}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {s.sources.length === 0 && <p className="m-0 text-sm opacity-60">No visits yet.</p>}
        </div>

        <div className="border border-hairline p-4">
          <h2 className="mb-3 text-lg">Most looked-at bags</h2>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="opacity-60">
                <th className="pb-1 font-normal">Bag</th>
                <th className="pb-1 text-right font-normal">Views</th>
                <th className="pb-1 text-right font-normal">Added</th>
              </tr>
            </thead>
            <tbody>
              {s.products.slice(0, 8).map((p) => (
                <tr key={p.slug} className="border-t border-hairline">
                  <td className="py-1 pr-2">
                    <a href={`/products/${p.slug}`} target="_blank" rel="noreferrer" className="underline-offset-2 hover:underline">
                      {productName(p.slug)}
                    </a>
                  </td>
                  <td className="py-1 text-right tabular-nums">{p.views}</td>
                  <td className="py-1 text-right tabular-nums">{p.adds}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {s.products.length === 0 && <p className="m-0 text-sm opacity-60">No bags viewed yet.</p>}
        </div>
      </section>

      <nav className="mb-3 flex flex-wrap gap-2 text-sm">
        {(Object.keys(SHOW) as Show[]).map((k) => (
          <Link
            key={k}
            href={href({ show: k, page: 1 })}
            className={`border px-3 py-1 ${show === k ? "border-burgundy bg-burgundy text-ivory" : "border-hairline"}`}
          >
            {SHOW[k]}
          </Link>
        ))}
      </nav>
      <p className="mb-3 text-sm opacity-60">
        {count ?? 0} {count === 1 ? "visit" : "visits"}
        {show === "live" ? " in the last 5 minutes" : ` · ${RANGES[range].toLowerCase()}`}. Click a visit to see everything they did.
      </p>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead>
            <tr className="border-b border-hairline">
              <th className="py-2 pr-3">Last seen</th>
              <th className="py-2 pr-3">What happened</th>
              <th className="py-2 pr-3">Bag</th>
              <th className="py-2 pr-3">Left on</th>
              <th className="py-2 pr-3">From</th>
              <th className="py-2 pr-3">Device</th>
              <th className="py-2 pr-3">City</th>
              <th className="py-2 text-right">Pages</th>
            </tr>
          </thead>
          <tbody>
            {visits.map((v) => {
              const st = statusOf(v, now);
              const items = v.bag ?? [];
              return (
                <tr key={v.id} className="border-b border-hairline align-top hover:bg-ivory-deep/50">
                  <td className="py-2 pr-3 whitespace-nowrap">
                    <Link href={`/admin/visitors/${v.id}`} className="underline">
                      {ago(v.last_seen_at, now)}
                    </Link>
                    <span className="block text-xs opacity-60">{time(v.started_at)}</span>
                  </td>
                  <td className="py-2 pr-3">
                    <span className={`inline-block px-1.5 py-0.5 text-xs whitespace-nowrap ${TONE[st.tone]}`}>{st.label}</span>
                    {v.orders && <span className="block text-xs opacity-70">{v.orders.customer_name}</span>}
                    {!v.orders && v.contact_phone && (
                      <span className="mt-1 block text-xs">
                        <strong>{v.contact_name || "No name"}</strong> · {phoneText(v.contact_phone)}
                        {v.contact_city && <span className="opacity-60"> · {v.contact_city}</span>}
                      </span>
                    )}
                    {(() => {
                      const o = orderedLater(v, later);
                      if (o) return <span className="mt-1 block text-xs text-[#1f6f43]">Came back and ordered #{o.order_no}</span>;
                      const wa = st.tone === "lost" ? followUpLink(v) : null;
                      return wa ? (
                        <span className="mt-1 block">
                          <FollowUp visitId={v.id} href={wa} messagedAt={v.followed_up_at} compact />
                        </span>
                      ) : null;
                    })()}
                    {v.is_returning && <span className="block text-xs opacity-60">Returning visitor</span>}
                  </td>
                  <td className="py-2 pr-3">
                    {items.length ? (
                      <>
                        <span className="tabular-nums">{pkr(v.bag_value)}</span>
                        <span className="block max-w-[220px] truncate text-xs opacity-70" title={items.map((l) => `${l.qty} × ${l.name}`).join(", ")}>
                          {items.map((l) => `${l.qty} × ${l.name}`).join(", ")}
                        </span>
                      </>
                    ) : (
                      <span className="opacity-40">-</span>
                    )}
                  </td>
                  <td className="max-w-[200px] truncate py-2 pr-3">{st.tone === "won" ? "-" : pageName(v.last_path)}</td>
                  <td className="py-2 pr-3 capitalize">
                    {v.source ?? "direct"}
                    {v.utm_campaign && <span className="block text-xs normal-case opacity-60">{v.utm_campaign}</span>}
                  </td>
                  <td className="py-2 pr-3">
                    <span className="capitalize">{v.device ?? "-"}</span>
                    <span className="block text-xs opacity-60">{v.browser}</span>
                  </td>
                  <td className="py-2 pr-3">{[v.city, v.country].filter(Boolean).join(", ") || "-"}</td>
                  <td className="py-2 text-right tabular-nums">{v.pages}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {visits.length === 0 && <p className="py-6">No visits here yet.</p>}

      {pages > 1 && (
        <nav className="mt-4 flex items-center gap-4 text-sm">
          {page > 1 && (
            <Link href={href({ page: page - 1 })} className="underline">
              Newer
            </Link>
          )}
          <span className="opacity-60">
            Page {page} of {pages}
          </span>
          {page < pages && (
            <Link href={href({ page: page + 1 })} className="underline">
              Older
            </Link>
          )}
        </nav>
      )}
    </main>
  );
}

export const instant = false;
