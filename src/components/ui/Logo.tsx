/**
 * The TAJ logo files have transparent backgrounds, so they are used as a CSS mask and
 * filled with a token colour (ivory on dark, burgundy on light). The artwork is never redrawn.
 */
const FILES = {
  lockup: { src: "/brand/taj.png", ratio: 1888 / 2048 },
  mark: { src: "/brand/taj-logo-black-2048.png", ratio: 1 },
};

export function Logo({
  variant = "lockup",
  tone = "burgundy",
  className = "h-12",
}: {
  variant?: keyof typeof FILES;
  tone?: "burgundy" | "ivory";
  className?: string;
}) {
  const f = FILES[variant];
  return (
    <span
      role="img"
      aria-label="TAJ"
      className={`inline-block ${tone === "ivory" ? "bg-ivory" : "bg-burgundy"} ${className}`}
      style={{
        aspectRatio: f.ratio,
        maskImage: `url(${f.src})`,
        WebkitMaskImage: `url(${f.src})`,
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskPosition: "center",
        WebkitMaskPosition: "center",
      }}
    />
  );
}
