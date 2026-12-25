"use server";
import { after } from "next/server";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { CATALOGUE_TAG } from "@/lib/catalogue";
import { pkr } from "@/lib/site";
import { checkoutSchema, fieldErrors, normalisePKMobile, OTHER_CITY, type CheckoutErrors } from "@/lib/validation";

export type CheckoutState = { error?: string; unavailable?: string; fields?: CheckoutErrors };

export async function placeOrder(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  // Bots fill every field; people never see this one.
  if (String(formData.get("website") ?? "")) return { error: "Something went wrong. Please try again." };

  // Same checks as the browser (SPEC.md 8.2): the browser is never trusted.
  const parsed = checkoutSchema.safeParse({
    name: formData.get("name") ?? "",
    phone: formData.get("phone") ?? "",
    email: formData.get("email") ?? "",
    emailOffers: formData.get("emailOffers") ?? undefined,
    city: formData.get("city") ?? "",
    otherCity: formData.get("otherCity") ?? "",
    area: formData.get("area") ?? "",
    address: formData.get("address") ?? "",
    notes: formData.get("notes") ?? "",
  });
  if (!parsed.success) return { error: "Please check the highlighted details.", fields: fieldErrors(parsed.error) };
  const f = parsed.data;
  const city = f.city === OTHER_CITY ? f.otherCity : f.city;
  // The current order function stores 03XXXXXXXXX and has no area or notes fields yet (Phase 6
  // rebuilds orders to SPEC.md 7), so area and notes travel inside the address for now.
  const phone = `0${normalisePKMobile(f.phone)!.slice(3)}`;
  const address = [`${f.address}, ${f.area}`, f.notes && `Notes: ${f.notes}`].filter(Boolean).join("\n");
  const name = f.name;

  let items: { variant_id: string; qty: number }[];
  try {
    const raw = JSON.parse(String(formData.get("items") ?? "[]")) as { variantId: string; qty: number }[];
    items = raw.map((l) => ({ variant_id: String(l.variantId), qty: Math.floor(Number(l.qty)) }));
  } catch {
    return { error: "Your bag could not be read. Please refresh the page." };
  }
  if (items.length === 0) return { error: "Your bag is empty." };
  // Sample bags from the temporary catalogue have no database record yet (until Phase 5).
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const sample = items.find((i) => !UUID.test(i.variant_id));
  if (sample) {
    return {
      error: "These are preview bags, so they can't be ordered yet. Ordering opens once the real catalogue is added.",
      unavailable: sample.variant_id,
    };
  }

  // Prices and stock are checked again inside the database. The cart's prices are never trusted.
  const db = createAdminClient();
  const { data, error } = await db.rpc("place_order", {
    p_customer_name: name,
    p_phone: phone,
    p_city: city,
    p_address: address,
    p_items: items,
  });

  if (error) {
    const m = /UNAVAILABLE:([0-9a-f-]{36})/.exec(error.message);
    if (m) return { error: "One bag is no longer available in that amount. Please check your bag.", unavailable: m[1] };
    if (error.message.includes("BAD_INPUT")) return { error: "Please check your details and try again." };
    console.error("place_order failed", error);
    return { error: "We could not place your order. Please try again in a minute." };
  }

  const order = (data as { out_id: string; out_order_no: number }[])[0];
  updateTag(CATALOGUE_TAG); // stock changed

  // Email and the offers opt-in (supabase/migrations/0008_order_email.sql). The order is already placed, so a
  // failure here (for example before that migration is run) is logged and never stops the buyer.
  if (f.email) {
    const { error: emailError } = await db
      .from("orders")
      .update({ email: f.email.toLowerCase(), email_offers: Boolean(f.emailOffers) })
      .eq("id", order.out_id);
    if (emailError) console.error("Saving the order email failed", emailError.message);
  }

  after(() => notifyOwner(order.out_id).catch((e) => console.error("Order email failed", e)));
  redirect(`/order/${order.out_id}?placed=1`);
}

/** Emails Ahmed about the new order, if Resend is set up. Runs after the buyer is redirected. */
async function notifyOwner(orderId: string) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.ORDER_EMAIL_TO;
  if (!key || !to) return;

  const db = createAdminClient();
  const { data: o } = await db
    .from("orders")
    .select("order_no,customer_name,phone,city,address,total_pkr,order_items(qty,unit_price_pkr,variants(colour_name,products(name)))")
    .eq("id", orderId)
    .single();
  if (!o) return;

  type Item = { qty: number; unit_price_pkr: number; variants: { colour_name: string; products: { name: string } } };
  const lines = (o.order_items as unknown as Item[])
    .map((i) => `${i.qty} x ${i.variants.products.name} (${i.variants.colour_name}), ${pkr(i.unit_price_pkr * i.qty)}`)
    .join("\n");

  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.ORDER_EMAIL_FROM || "TAJ Orders <onboarding@resend.dev>",
      to,
      subject: `New order #${o.order_no}, ${pkr(o.total_pkr)}`,
      text: `Order #${o.order_no}\n\n${o.customer_name}\n${o.phone}\n${o.address}, ${o.city}\n\n${lines}\n\nTotal: ${pkr(o.total_pkr)} (cash on delivery)`,
    }),
  });
}
