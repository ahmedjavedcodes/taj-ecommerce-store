"use client";
import { usePathname } from "next/navigation";
import { Header } from "./Header";

/**
 * The white header for the new-design pages, with the current category's nav link struck through.
 * Kept separate so only these routes (all prerendered) read the pathname.
 */
export function SiteHeader({ whatsappHref }: { whatsappHref: string }) {
  const path = usePathname();
  return <Header variant="white" whatsappHref={whatsappHref} current={path} />;
}
