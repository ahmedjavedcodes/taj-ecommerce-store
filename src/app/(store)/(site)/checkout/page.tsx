import type { Metadata } from "next";
import { CheckoutForm } from "./CheckoutForm";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

/** COD checkout (SPEC.md 8.1): white, thin, Archivo, black buttons, hairlines. */
export default function Checkout() {
  return <CheckoutForm />;
}
