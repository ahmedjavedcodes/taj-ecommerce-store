import Link from "next/link";
import { bannerH, btnPhoto, scriptLine } from "@/components/ui/styles";
import { ArtImage, type Shot } from "./ArtImage";

const gradDesktop =
  "bg-[linear-gradient(90deg,rgba(14,14,14,0.42)_0%,rgba(14,14,14,0.12)_42%,rgba(14,14,14,0)_60%)]";
const gradPhone =
  "phone:bg-[linear-gradient(180deg,rgba(14,14,14,0.6)_0%,rgba(14,14,14,0.25)_40%,rgba(14,14,14,0)_60%)]";
const gradPhoneSoft =
  "phone:bg-[linear-gradient(180deg,rgba(14,14,14,0.3)_0%,rgba(14,14,14,0.1)_28%,rgba(14,14,14,0)_42%)]";

/**
 * Collection banner (SPEC.md 6.2): text always on the photo. Desktop: middle-left over a soft
 * left gradient. Phone: the full 9:16 photo, script line and heading at the top, the button
 * at the bottom, with the bags between. The row it introduces follows straight after.
 */
export function CollectionBanner({
  shot,
  alt,
  script,
  title,
  cta,
  href,
  softOnPhone = false,
}: {
  shot: { desktop: Shot; phone: Shot };
  alt: string;
  script: string;
  title: string;
  cta: string;
  href: string;
  /** A lighter top gradient on phone, for a photo that is already dark at the top. */
  softOnPhone?: boolean;
}) {
  return (
    // Desktop: full width but shorter (2:1, owner's request); the photo is trimmed top and bottom,
    // never stretched. It uses the 2x enlargement, so it stays sharp. Phone: the full 9:16 photo.
    <section aria-label={title}>
      <div className="relative aspect-[2/1] w-full overflow-hidden bg-[#E9E4DA] phone:aspect-[9/16]">
        <ArtImage {...shot} alt={alt} />
        <div className={`pointer-events-none absolute inset-0 ${gradDesktop} ${softOnPhone ? gradPhoneSoft : gradPhone}`} />
        <div data-reveal className="absolute top-1/2 left-14 z-[1] flex max-w-[460px] -translate-y-1/2 flex-col items-start gap-[14px] text-left text-paper phone:top-11 phone:right-0 phone:bottom-9 phone:left-0 phone:max-w-none phone:translate-y-0 phone:items-center phone:px-5 phone:text-center">
          <p className={scriptLine}>{script}</p>
          <h2 className={bannerH}>{title}</h2>
          <Link href={href} className={`${btnPhoto} phone:mt-auto`}>
            {cta}
          </Link>
        </div>
      </div>
    </section>
  );
}
