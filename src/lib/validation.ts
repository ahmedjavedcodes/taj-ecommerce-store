import { z } from "zod";

/** Cities for the checkout select (SPEC.md 8.1): Lahore first, then major cities, then "Other". */
export const CITIES = [
  "Lahore",
  "Karachi",
  "Islamabad",
  "Rawalpindi",
  "Faisalabad",
  "Multan",
  "Gujranwala",
  "Sialkot",
  "Peshawar",
  "Quetta",
  "Hyderabad",
  "Bahawalpur",
  "Sargodha",
  "Sahiwal",
  "Abbottabad",
] as const;
export const OTHER_CITY = "Other";

/**
 * Pakistani mobile numbers (SPEC.md 8.2): 03XXXXXXXXX, +923XXXXXXXXX or 923XXXXXXXXX,
 * spaces and dashes allowed. Returns +923XXXXXXXXX, or null if it isn't one.
 */
export function normalisePKMobile(raw: string): string | null {
  const d = raw.replace(/[\s-]/g, "");
  const m = /^(?:\+92|92|0)(3\d{9})$/.exec(d);
  return m ? `+92${m[1]}` : null;
}

/** The checkout form (SPEC.md 8.1 and 8.2). Used in the browser and again on the server. */
export const checkoutSchema = z
  .object({
    name: z.string().trim().min(2, "Please enter your full name.").max(60, "Please keep your name under 60 characters."),
    phone: z
      .string()
      .trim()
      .refine((v) => normalisePKMobile(v) !== null, "Please enter a Pakistani mobile number, like 0300 1234567."),
    // Optional (owner's request, 25 Dec): for order updates and, if they keep the box ticked, new offers.
    email: z
      .string()
      .trim()
      .max(120, "Please keep your email under 120 characters.")
      .optional()
      .default("")
      .refine((v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Please enter an email like name@example.com, or leave it empty."),
    emailOffers: z.string().optional(),
    city: z.string().trim().min(1, "Please choose your city."),
    otherCity: z.string().trim().max(60).optional().default(""),
    area: z.string().trim().min(2, "Please enter your area or society, like DHA Phase 5.").max(80),
    address: z.string().trim().min(10, "Please enter your full address: house number, street and block.").max(240),
    notes: z.string().trim().max(300, "Please keep notes under 300 characters.").optional().default(""),
  })
  .refine((v) => v.city !== OTHER_CITY || v.otherCity.length >= 2, { path: ["otherCity"], message: "Please type your city." });

export type CheckoutInput = z.input<typeof checkoutSchema>;
export type CheckoutErrors = Partial<Record<keyof CheckoutInput, string>>;

/** First error message per field, for showing under each input. */
export function fieldErrors(error: z.ZodError): CheckoutErrors {
  const out: CheckoutErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as keyof CheckoutInput;
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}
