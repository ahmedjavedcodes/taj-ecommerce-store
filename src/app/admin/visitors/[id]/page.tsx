import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { AutoRefresh } from "../AutoRefresh";
import { FollowUp } from "../FollowUp";
import { TONE, VISIT_COLUMNS, clock, duration, pageName, pkr, productName, requestTime, statusOf, time, type VisitRow, followUpLink, laterOrders, orderedLater, phoneText } from "../shared";

type Event = { id: number; at: string; type: string; path: string | null; product_slug: string | null; data: Record<string, unknown> | null };

/** One visit, step by step: every page, every bag looked at or added, and where they left. */
export default async function VisitPage({ params }: { params: Promise<{ id: string }> }) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const { data: visit } = await supabase.from("visits").select(VISIT_COLUMNS).eq("id", id).maybeSingle();
  if (!visit) notFound();
  const v = visit as unknown as VisitRow;

  const [{ data: events }, { data: others }] = await Promise.all([
    supabase.from("visit_events").select("id,at,type,path,product_slug,data").eq("visit_id", id).order("at").limit(1000),
    supabase
      .from("visits")
      .select(VISIT_COLUMNS)
      .eq("visitor_id", v.visitor_id)
      .neq("id", id)
      .order("started_at", { ascending: false })
      .limit(20),
  ]);

  const now = requestTime();
  const st = statusOf(v, now);
  const list = (events ?? []) as Event[];
  const past = (others ?? []) as unknown as VisitRow[];
  const items = v.bag ?? [];
  const later = orderedLater(v, await laterOrders(supabase, [v]));
  const wa = followUpLink(v);

  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-8">
      <AutoRefresh />
      <Link href="/admin/visitors" className="text-sm underline">
        ← All visitors
      </Link>
      <div className="mt-3 mb-6 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl">Visit on {time(v.started_at)}</h1>
        <span className={`px-2 py-0.5 text-sm ${TONE[st.tone]}`}>{st.label}</span>
      </div>

      <section className="mb-8 grid gap-px border border-hairline bg-hairline text-sm sm:grid-cols-2 md:grid-cols-4">
        <Fact label="Came from" value={v.source ?? "direct"} sub={v.utm_campaign ?? v.referrer ?? undefined} capital />
        <Fact label="Device" value={v.device ?? "-"} sub={v.browser ?? undefined} capital />
        <Fact label="Location" value={[v.city, v.country].filter(Boolean).join(", ") || "Unknown"} />
        <Fact
          label="Time on site"
          value={duration(v.started_at, v.last_seen_at)}
          sub={`${v.pages} ${v.pages === 1 ? "page" : "pages"} · ${v.is_returning ? `returning (${past.length} other visits)` : "first visit"}`}
        />
      </section>

      <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_300px]">
        <section>
          <h2 className="mb-3 text-xl">What they did</h2>
          <ol className="m-0 list-none border-l border-hairline p-0">
            {list.map((e, i) => {
              const prev = list[i - 1];
              return (
                <li key={e.id} className="relative pb-4 pl-5">
                  <span className={`absolute top-1.5 -left-[5px] size-2.5 rounded-full ${dot(e.type)}`} />
                  <p className="m-0 text-xs tabular-nums opacity-60">
                    {clock(e.at)}
                    {prev && <span> · +{duration(prev.at, e.at)}</span>}
                  </p>
                  <p className="m-0">{describe(e)}</p>
                </li>
              );
            })}
          </ol>
          {list.length === 0 && <p className="opacity-60">No steps recorded.</p>}
        </section>

        <aside className="flex flex-col gap-6">
          {!v.order_id && v.contact_phone && (
            <div className="border border-burgundy p-4 text-sm">
              <h2 className="mb-2 text-lg">Details they typed at checkout</h2>
              <p className="m-0 text-base font-semibold">{v.contact_name || "No name given"}</p>
              <p className="m-0 mt-1 tabular-nums">{phoneText(v.contact_phone)}</p>
              {v.contact_city && <p className="m-0 mt-1 opacity-70">{v.contact_city}</p>}
              {later ? (
                <p className="m-0 mt-3 text-[#1f6f43]">They came back and ordered (#{later.order_no}). No need to message.</p>
              ) : (
                wa && (
                  <div className="mt-3">
                    <FollowUp visitId={v.id} href={wa} messagedAt={v.followed_up_at} />
                    {v.followed_up_at && <p className="m-0 mt-2 text-xs opacity-60">Messaged {time(v.followed_up_at)}</p>}
                  </div>
                )
              )}
            </div>
          )}
          {v.orders && v.order_id && (
            <div className="border border-[#1f6f43] p-4 text-sm">
              <h2 className="mb-2 text-lg">Order #{v.orders.order_no}</h2>
              <p className="m-0">{v.orders.customer_name}, {v.orders.city}</p>
              <p className="m-0 mt-1 tabular-nums">{pkr(v.orders.total_pkr)} · {v.orders.status}</p>
              <a href={`/order/${v.order_id}`} target="_blank" rel="noreferrer" className="mt-2 inline-block underline">
                Open order page
              </a>
            </div>
          )}

          <div className="border border-hairline p-4 text-sm">
            <h2 className="mb-2 text-lg">{v.order_id ? "What they bought" : "Their bag when they left"}</h2>
            {items.length ? (
              <>
                <ul className="m-0 list-none p-0">
                  {items.map((l, i) => (
                    <li key={i} className="flex justify-between gap-3 border-b border-hairline py-1.5">
                      <span>
                        {l.qty} × {l.name}
                        {l.colour && <span className="block text-xs opacity-60">{l.colour}</span>}
                      </span>
                      <span className="tabular-nums">{pkr(l.price * l.qty)}</span>
                    </li>
                  ))}
                </ul>
                <p className="m-0 mt-2 flex justify-between font-semibold">
                  <span>Total</span>
                  <span className="tabular-nums">{pkr(v.bag_value)}</span>
                </p>
              </>
            ) : (
              <p className="m-0 opacity-60">Nothing in the bag.</p>
            )}
          </div>

          {past.length > 0 && (
            <div className="border border-hairline p-4 text-sm">
              <h2 className="mb-2 text-lg">Their other visits</h2>
              <ul className="m-0 list-none p-0">
                {past.map((o) => {
                  const os = statusOf(o, now);
                  return (
                    <li key={o.id} className="border-b border-hairline py-1.5">
                      <Link href={`/admin/visitors/${o.id}`} className="underline">
                        {time(o.started_at)}
                      </Link>
                      <span className={`ml-2 px-1 py-0.5 text-xs ${TONE[os.tone]}`}>{os.label}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}

function Fact({ label, value, sub, capital }: { label: string; value: string; sub?: string; capital?: boolean }) {
  return (
    <div className="bg-paper p-4">
      <p className="m-0 text-xs uppercase tracking-wide opacity-60">{label}</p>
      <p className={`m-0 mt-1 text-lg ${capital ? "capitalize" : ""}`}>{value}</p>
      {sub && <p className="m-0 mt-0.5 truncate text-xs opacity-60" title={sub}>{sub}</p>}
    </div>
  );
}

function dot(type: string) {
  if (type === "order") return "bg-[#1f6f43]";
  if (type === "add_to_bag" || type.startsWith("checkout")) return "bg-burgundy";
  if (type === "leave") return "bg-ink";
  return "bg-hairline";
}

function describe(e: Event) {
  const d = e.data ?? {};
  const name = (d.name as string) || productName(e.product_slug);
  const colour = d.colour ? ` (${d.colour})` : "";
  switch (e.type) {
    case "page":
      return <>Opened <strong>{pageName(e.path)}</strong></>;
    case "view_product":
      return <>Looked at <strong>{name}</strong>{colour}{d.price ? ` · ${pkr(d.price as number)}` : ""}</>;
    case "add_to_bag":
      return <>Added <strong>{name}</strong>{colour} to the bag · bag now {pkr(d.bag_value as number)}</>;
    case "remove_from_bag":
      return <>Took <strong>{name}</strong>{colour} out of the bag · bag now {pkr(d.bag_value as number)}</>;
    case "checkout":
      return <>Went to <strong>checkout</strong> with {pkr(d.bag_value as number)} in the bag</>;
    case "checkout_details":
      return <>Started filling in their details</>;
    case "checkout_ready":
      return <>Filled in all their details</>;
    case "checkout_contact":
      return <>Typed their mobile number (saved for follow-up)</>;
    case "order":
      return <strong>Placed the order · {pkr(d.bag_value as number)}</strong>;
    case "leave":
      return <>Left the site from <strong>{pageName(e.path)}</strong>{d.seconds ? ` after ${d.seconds}s on that page` : ""}</>;
    default:
      return e.type;
  }
}

export const instant = false;
