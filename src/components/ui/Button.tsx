import Link from "next/link";

/**
 * Buttons from SPEC.md section 3: a solid box with bold (700) sentence-case Archivo text.
 * - dark: black box, white text (on white)
 * - light: white box, black text (on photos)
 * - outline: white box with a 1px black outline ("Buy it now", "Order on WhatsApp")
 */
type Variant = "dark" | "light" | "outline";
/**
 * - section: "View all", 44px (38px on phone)
 * - photo: hero and banner buttons, 46px, at least 230px wide
 * - add: small "Add" in lists, 40px
 * - lg: full-width actions, 54px ("Add to bag", "Checkout")
 * - xl: product page actions, 56px
 */
type Size = "section" | "photo" | "add" | "lg" | "xl";

const base = "inline-flex box-border cursor-pointer items-center justify-center gap-[10px] whitespace-nowrap font-bold transition-[scale,opacity] duration-150 ease-out active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100";

const variants: Record<Variant, string> = {
  dark: "border-none bg-ink text-paper hover:text-paper",
  light: "border-none bg-paper text-ink hover:text-ink",
  outline: "border border-ink bg-paper text-ink hover:text-ink",
};

const sizes: Record<Size, string> = {
  section: "h-11 flex-none px-7 text-[15px] phone:h-[38px] phone:px-[18px] phone:text-[13px]",
  photo: "h-[46px] min-w-[230px] px-8 text-[15px]",
  add: "h-10 flex-none px-5 text-[14px]",
  lg: "h-[54px] px-6 text-[15px]",
  xl: "h-14 px-6 text-[15px]",
};

export function buttonClass(variant: Variant = "dark", size: Size = "lg", extra = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`;
}

type Common = { variant?: Variant; size?: Size; className?: string; children: React.ReactNode };

export function Button({
  variant,
  size,
  className,
  children,
  ...rest
}: Common & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className">) {
  return (
    <button type="button" className={buttonClass(variant, size, className)} {...rest}>
      {children}
    </button>
  );
}

/** The same look for a link: internal paths use next/link, anything else (wa.me) a plain <a>. */
export function ButtonLink({
  href,
  variant,
  size,
  className,
  children,
  ...rest
}: Common & { href: string } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "className" | "href">) {
  const cls = buttonClass(variant, size, className);
  if (href.startsWith("/") || href.startsWith("#")) {
    return (
      <Link href={href} className={cls} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={cls} {...rest}>
      {children}
    </a>
  );
}
