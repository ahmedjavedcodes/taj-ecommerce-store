/**
 * Delivery charges (owner, 21 Dec 2026): free when the bag total is Rs.3,500 or more,
 * otherwise Rs.250, anywhere in Pakistan. Change the two numbers here and the bag, checkout
 * and order total all follow. (Later these move to the `settings` table, SPEC.md 9.)
 */
export const FREE_DELIVERY_FROM = 3500;
export const DELIVERY_CHARGE = 250;

export function deliveryFor(subtotal: number): number {
  return subtotal <= 0 || subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_CHARGE;
}

/** How much more to spend for free delivery (0 once it's free). */
export const toFreeDelivery = (subtotal: number) => Math.max(0, FREE_DELIVERY_FROM - subtotal);

/**
 * Delivery time (owner, 21 Dec 2026): 4-5 business days, counting the day of the order as day 1.
 * Business days are Monday to Friday, minus Pakistan's public holidays below. An order on Monday
 * arrives Thursday to Friday; at the weekend or on a holiday, counting starts on the next business day.
 */
export const DELIVERY_DAYS = { from: 4, to: 5 } as const;

/** Today's date in Pakistan, as a plain calendar date (no time of day). */
function todayInPakistan(now: Date): Date {
  const [y, m, d] = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi", year: "numeric", month: "2-digit", day: "2-digit" })
    .format(now)
    .split("-")
    .map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

/** Public holidays on the same date every year (MM-DD). */
const FIXED_HOLIDAYS = [
  "02-05", // Kashmir Solidarity Day
  "03-23", // Pakistan Day
  "05-01", // Labour Day
  "05-28", // Youm-e-Takbeer
  "08-14", // Independence Day
  "11-09", // Iqbal Day
  "12-25", // Quaid-e-Azam Day
];

/**
 * Holidays that follow the moon (YYYY-MM-DD). These are ESTIMATES until the government announces
 * them: update this list each year when the dates are confirmed.
 */
const MOON_HOLIDAYS = [
  // 2027 (estimated)
  "2027-03-10", "2027-03-11", "2027-03-12", // Eid-ul-Fitr
  "2027-05-17", "2027-05-18", "2027-05-19", // Eid-ul-Adha
  "2027-06-15", "2027-06-16", // Ashura (9th and 10th Muharram)
  "2027-08-15", // 12 Rabi-ul-Awal
];

const iso = (d: Date) => d.toISOString().slice(0, 10);
const isHoliday = (d: Date) => FIXED_HOLIDAYS.includes(iso(d).slice(5)) || MOON_HOLIDAYS.includes(iso(d));
const isWeekday = (d: Date) => d.getUTCDay() >= 1 && d.getUTCDay() <= 5;
const isBusinessDay = (d: Date) => isWeekday(d) && !isHoliday(d);

/** The date of the nth business day, where the order day (if a weekday) is day 1. */
function nthBusinessDay(start: Date, n: number): Date {
  const d = new Date(start);
  let count = isBusinessDay(d) ? 1 : 0;
  while (count < n) {
    d.setUTCDate(d.getUTCDate() + 1);
    if (isBusinessDay(d)) count++;
  }
  return d;
}

export function deliveryWindow(now = new Date()): { from: Date; to: Date } {
  const today = todayInPakistan(now);
  return { from: nthBusinessDay(today, DELIVERY_DAYS.from), to: nthBusinessDay(today, DELIVERY_DAYS.to) };
}

/** "Thu 24 – Fri 25 Dec", or "Fri 30 Jan – Mon 2 Feb" across months. */
export function formatWindow({ from, to }: { from: Date; to: Date }): string {
  const day = (d: Date) => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", weekday: "short", day: "numeric" }).format(d);
  const month = (d: Date) => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", month: "short" }).format(d);
  return from.getUTCMonth() === to.getUTCMonth()
    ? `${day(from)} – ${day(to)} ${month(to)}`
    : `${day(from)} ${month(from)} – ${day(to)} ${month(to)}`;
}
