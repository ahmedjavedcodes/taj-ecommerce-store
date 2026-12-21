import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 bg-ink px-6 py-24 text-center text-ivory">
      <Logo tone="ivory" className="h-24" />
      <h1 className="font-display text-4xl md:text-5xl">This page is not here.</h1>
      <p className="opacity-70">The bag may have sold out or moved.</p>
      <Link href="/collections/all" className="bg-ivory px-8 py-4 font-semibold text-ink">
        Find my bag
      </Link>
    </main>
  );
}
