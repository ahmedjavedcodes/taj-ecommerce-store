import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { createAdminClient } from "@/lib/supabase/admin";
import { pkr, whatsappLink } from "@/lib/site";
import { ClearCart } from "./ClearCart";
import { SuccessCheck } from "./SuccessCheck";
import { Rise } from "./Rise";
import { CopyButton } from "./CopyButton";
import { TrackPurchase } from "./TrackPurchase";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };

const STATUS: Record<string, string> = {
  placed: "Placed, waiting for your confirmation.",
  confirmed: "Confirmed. Being packed.",
  dispatched: "On its way.",
  delivered: "Delivered.",
  returned: "Returned.",
  cancelled: "Cancelled.",
};

export default function OrderPage({ params, searchParams }: PageProps<"/order/[id]">) {
  return (
    <div className="mx-auto w-full max-w-2xl px-5 py-14 md:py-20">
      <Suspense fallback={<p className="opacity-60">Loading your order…</p>}>
        <Order params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

type Item = { qty: number; unit_price_pkr: number; variants: { colour_name: string; products: { name: string; slug: string } } };

async function Order({ params, searchParams }: Pick<PageProps<"/order/[id]">, "params" | "searchParams">) {
  const { id } = await params;
  const { placed } = await searchParams;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();

  // The order id is an unguessable UUID; only the buyer has the link. Show no phone or address here.
  const { data: o } = await createAdminClient()
    .from("orders")
    .select("order_no,customer_name,city,status,total_pkr,order_items(qty,unit_price_pkr,variants(colour_name,products(name,slug)))")
    .eq("id", id)
    .maybeSingle();
  if (!o) notFound();

  const items = o.order_items as unknown as Item[];
  const firstName = o.customer_name.split(" ")[0];
  const wa = whatsappLink(
    `Hello TAJ, I placed order #${o.order_no}:\n` +
      items.map((i) => `${i.qty} x ${i.variants.products.name} (${i.variants.colour_name})`).join("\n") +
      `\nTotal ${pkr(o.total_pkr)}. Please confirm.`,
  );

  return (
    <>
      {placed && <ClearCart />}
      {placed && (
        <TrackPurchase
          orderId={id}
          orderNo={o.order_no}
          total={o.total_pkr}
          items={items.map((i) => ({
            id: i.variants.products.slug,
            name: i.variants.products.name,
            price: i.unit_price_pkr,
            qty: i.qty,
            colour: i.variants.colour_name,
          }))}
        />
      )}
      {placed ? <SuccessCheck /> : null}
      <Rise delay={placed ? 1.1 : 0}>
        <h1 className="font-display mt-6 text-5xl leading-tight md:text-7xl">Thank you, {firstName}.</h1>
        <p className="mt-4 text-lg opacity-80">
          Order {o.order_no}. {STATUS[o.status] ?? o.status}
        </p>
        <div className="mt-2">
          <CopyButton text={String(o.order_no)} />
        </div>
      </Rise>

      {o.status === "placed" && (
        <Rise delay={placed ? 1.3 : 0.1}>
          <div className="mt-8 flex flex-col items-start gap-4 border border-ivory/20 p-6">
            {wa ? (
              <>
                <p className="text-lg">One last step. Send us your order on WhatsApp and we confirm it. Confirmed orders go out first.</p>
                <a href={wa} className="w-full bg-ivory px-7 py-5 text-center font-semibold text-ink transition-transform active:scale-[0.98] md:w-auto">
                  Confirm my order on WhatsApp
                </a>
              </>
            ) : (
              <p className="text-lg">We will message you to confirm your order before it is sent.</p>
            )}
          </div>
        </Rise>
      )}

      <Rise delay={placed ? 1.5 : 0.2}>
        <ul className="mt-10 border-t border-ivory/15">
          {items.map((i, n) => (
            <li key={n} className="flex justify-between gap-4 border-b border-ivory/15 py-4 text-sm">
              <span>
                <Link href={`/products/${i.variants.products.slug}`} className="font-display text-lg">
                  {i.variants.products.name}
                </Link>
                <span className="block opacity-60">
                  {i.variants.colour_name} × {i.qty}
                </span>
              </span>
              <span className="tabular-nums">{pkr(i.unit_price_pkr * i.qty)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 flex justify-between text-lg">
          <span>Total, pay on delivery</span>
          <span className="tabular-nums">{pkr(o.total_pkr)}</span>
        </p>
        <p className="mt-2 text-sm opacity-60">Delivering to {o.city}. Keep this page to check on your order.</p>
        <Link href="/collections/all" className="mt-8 inline-block font-semibold underline underline-offset-4">
          Find another bag
        </Link>
      </Rise>
    </>
  );
}
