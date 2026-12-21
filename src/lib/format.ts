/** Prices are PKR, written "Rs.15,500": no space, comma thousands, no decimals (SPEC.md section 2). */
export function formatPKR(n: number): string {
  return `Rs.${Math.round(n).toLocaleString("en-US")}`;
}

/** A price of 0 means Ahmed has not set it yet: show the placeholder (SPEC.md section 9). */
export function priceLabel(n: number): string {
  return n > 0 ? formatPKR(n) : "[PRICE]";
}

/** "-22%" from a price and a compare-at price, or null when there is no discount. */
export function discountTag(price: number, compareAt: number | null): string | null {
  if (!compareAt || compareAt <= price || price <= 0) return null;
  return `-${Math.round((1 - price / compareAt) * 100)}%`;
}
