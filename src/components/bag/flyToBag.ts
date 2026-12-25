/**
 * "Added" moment: a copy of the bag's photo slides from where it was into the bag icon in the
 * header, shrinking as it goes. Resolves when it lands, so the bag drawer can open after.
 * Skipped (resolves straight away) with reduced motion or when nothing can be measured.
 */
export function flyToBag(from: DOMRect | null | undefined, src?: string | null): Promise<void> {
  return flyTo("[data-bag-icon]", 40, from, src);
}

/**
 * Hearting a bag (owner's request): the same moment, into the heart in the header, which gives a small
 * bump as the photo lands. Nothing opens.
 */
export function flyToFavourites(from: DOMRect | null | undefined, src?: string | null): Promise<void> {
  return flyTo("[data-fav-icon]", 88, from, src);
}

function flyTo(selector: string, fromRight: number, from: DOMRect | null | undefined, src?: string | null): Promise<void> {
  if (typeof window === "undefined" || !from || !from.width) return Promise.resolve();
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return Promise.resolve();
  const el = [...document.querySelectorAll<HTMLElement>(selector)].find((e) => e.getBoundingClientRect().width > 0);
  const icon = el?.getBoundingClientRect();
  if (!icon) return Promise.resolve();
  // When the header has scrolled away (phone), aim at the top-right corner where the icon lives.
  const target = icon.bottom > 0 ? icon : new DOMRect(window.innerWidth - fromRight, 20, 24, 24);

  // Start as a small card centred on the photo, not the full photo, so the move reads clearly.
  const w = Math.min(from.width, 160);
  const h = w * 1.25;
  const x = from.left + from.width / 2 - w / 2;
  const y = from.top + from.height / 2 - h / 2;
  const dx = target.left + target.width / 2 - (x + w / 2);
  const dy = target.top + target.height / 2 - (y + h / 2);

  const ghost = document.createElement("div");
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${x}px`,
    top: `${y}px`,
    width: `${w}px`,
    height: `${h}px`,
    zIndex: "80",
    pointerEvents: "none",
    background: src ? `#F5F4F2 center / cover no-repeat url("${src}")` : "#ECEAE5",
    boxShadow: "0 10px 30px rgba(14,14,14,0.18)",
  });
  document.body.appendChild(ghost);

  const anim = ghost.animate(
    [
      { transform: "translate(0, 0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * 0.55}px, ${dy * 0.35}px) scale(0.55)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.12)`, opacity: 0.4 },
    ],
    { duration: 650, easing: "cubic-bezier(.5,0,.2,1)", fill: "forwards" },
  );
  const land = () => {
    ghost.remove();
    // The icon takes the hit: a quick bump.
    if (icon.bottom > 0) el?.animate([{ transform: "scale(1)" }, { transform: "scale(1.25)" }, { transform: "scale(1)" }], { duration: 320, easing: "ease-out" });
  };
  return anim.finished.then(land, land);
}
