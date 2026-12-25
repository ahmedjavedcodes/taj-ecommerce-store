import { getImageProps } from "next/image";

export type Shot = { src: string; width: number; height: number };

/**
 * One photo with a wide crop for desktop and a tall crop for phone (700px and below).
 * A <picture> so the browser downloads only the crop it shows. When there is no tall photo,
 * phone uses the wide one, shifted by `phonePosition` (e.g. "57% 50%") to keep the bag in view.
 */
export function ArtImage({
  desktop,
  phone,
  phonePosition,
  alt,
  eager = false,
  className = "",
}: {
  desktop: Shot;
  phone?: Shot;
  phonePosition?: string;
  alt: string;
  /** The first hero slide: load straight away, at high priority. */
  eager?: boolean;
  className?: string;
}) {
  const common = { alt, sizes: "100vw", quality: 92 };
  const phoneSet = phone ? getImageProps({ ...common, ...phone }).props.srcSet : undefined;
  const { props } = getImageProps({
    ...common,
    // With no tall photo, a phone shows only a narrow slice of the wide one at full screen height,
    // so it needs the full-size original (a 100vw request would fetch a smaller, blurrier copy).
    sizes: phonePosition ? "(max-width: 700px) 400vw, 100vw" : "100vw",
    ...desktop,
    loading: eager ? "eager" : "lazy",
    fetchPriority: eager ? "high" : undefined,
  });

  return (
    <picture>
      {phoneSet && <source media="(max-width: 700px)" srcSet={phoneSet} />}
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt comes from props */}
      <img
        {...props}
        style={phonePosition ? ({ "--pp": phonePosition } as React.CSSProperties) : undefined}
        className={`absolute inset-0 h-full w-full object-cover ${phonePosition ? "phone:[object-position:var(--pp)]" : ""} ${className}`}
      />
    </picture>
  );
}

const wide = (name: string): Shot => ({ src: `/images/${name}-16x9.jpg`, width: 1344, height: 756 });
const tall = (name: string): Shot => ({ src: `/images/${name}-9x16.jpg`, width: 756, height: 1344 });
/** Banners use the 2x enlargement (scripts/upscale-banners.mjs) so retina desktops stay crisp. */
const wide2x = (name: string): Shot => ({ src: `/images/${name}-16x9@2x.jpg`, width: 2688, height: 1512 });

export const shots = {
  heroClutches: { desktop: wide("hero-clutches"), phonePosition: "57% 50%" },
  heroPremium: { desktop: wide("hero-premium"), phone: tall("hero-premium") },
  heroTotes: { desktop: wide("hero-totes"), phone: tall("hero-totes") },
  heroCrossBody: { desktop: wide("hero-crossbody-street"), phone: tall("hero-crossbody-street") },
  floral: { desktop: wide2x("banner-floral"), phone: tall("banner-floral") },
  crystal: { desktop: wide2x("banner-crystal"), phone: tall("banner-crystal") },
  totes: { desktop: wide2x("banner-totes"), phone: tall("banner-totes") },
  curve: { desktop: wide2x("banner-curve"), phone: tall("banner-curve") },
};
