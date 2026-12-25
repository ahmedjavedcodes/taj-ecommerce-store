import Link from "next/link";
import { cacheLife } from "next/cache";
import { categories, social } from "@/lib/nav";
import { whatsappLink } from "@/lib/site";

const label = "m-0 mb-[6px] text-[12px] tracking-[0.2em] text-footer-muted uppercase";
const link = "text-footer-text";

export async function Footer() {
  "use cache";
  cacheLife("days"); // the year below is read at render time, so keep the footer cached
  const wa = whatsappLink("Hello TAJ, I have a question.") ?? "/#trust";
  return (
    <footer className="bg-ink px-10 pt-[72px] pb-8 text-[#F2EFE8]">
      <div className="flex flex-wrap justify-between gap-12 text-[15px]">
        <div className="flex max-w-[320px] flex-col gap-[14px]">
          <span className="text-[64px] leading-none font-bold">TAJ</span>
          <span className="text-[15px] leading-[1.6] text-footer-body">
            Handbags for every occasion: weddings, dinners and every day in between. Curated in Lahore.
          </span>
        </div>
        <div className="flex flex-wrap gap-x-[72px] gap-y-10">
          <nav aria-label="Shop" className="flex min-w-[150px] flex-col gap-3">
            <p className={label}>Shop</p>
            <Link href="/#new" className={link}>
              New Arrivals
            </Link>
            {categories.map((c) => (
              <Link key={c.href} href={c.href} className={link}>
                {c.name}
              </Link>
            ))}
          </nav>
          <nav aria-label="Help" className="flex min-w-[150px] flex-col gap-3">
            <p className={label}>Help</p>
            <Link href="/#trust" className={link}>
              How to order
            </Link>
            <Link href="/#trust" className={link}>
              Delivery
            </Link>
            <Link href="/returns" className={link}>
              Returns
            </Link>
            <Link href="/privacy" className={link}>
              Privacy policy
            </Link>
            <Link href="/terms" className={link}>
              Terms of Service
            </Link>
            <a href={wa} className={link}>
              Contact
            </a>
          </nav>
          <nav aria-label="Follow" className="flex min-w-[150px] flex-col gap-3">
            <p className={label}>Follow</p>
            <a href={social.instagram} className={link}>
              Instagram
            </a>
            <a href={social.tiktok} className={link}>
              TikTok
            </a>
            <a href={wa} className={link}>
              WhatsApp
            </a>
          </nav>
        </div>
      </div>
      <div className="mt-16 flex flex-wrap justify-between gap-3 border-t border-footer-line pt-6 text-[13px] text-footer-muted">
        <span>© {new Date().getFullYear()} TAJ. Lahore, Pakistan.</span>
        <span>PK / PKR</span>
      </div>
    </footer>
  );
}
