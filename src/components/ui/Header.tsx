import Image from "next/image";
import Link from "next/link";

export function Header() {
  return (
    <header className="flex items-center justify-between border-b border-hairline bg-ivory px-6 py-3">
      <Link href="/" aria-label="TAJ home">
        <Image
          src="/brand/taj-lockup-stacked-burgundy-2048.png"
          alt="TAJ"
          width={1888}
          height={2048}
          priority
          sizes="64px"
          className="h-16 w-auto"
        />
      </Link>
    </header>
  );
}
