/** Store links shared by the header, mobile menu, home page and footer. */
export const categoryLinks = {
  fancyClutches: { name: "Fancy Clutches", href: "/collections/fancy-clutches" },
  crossBody: { name: "Cross-body", href: "/collections/cross-body" },
  premiumBags: { name: "Premium Bags", href: "/collections/premium-bags" },
  totes: { name: "Totes", href: "/collections/totes" },
} as const;

/** The four categories in the order the menu, grid and footer list them. */
export const categories = [
  categoryLinks.fancyClutches,
  categoryLinks.crossBody,
  categoryLinks.premiumBags,
  categoryLinks.totes,
];

/** Placeholders until the accounts exist. */
export const social = { instagram: "#", tiktok: "#" };
