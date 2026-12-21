import { kicker } from "@/components/ui/styles";

/** Six post slots under the handle. [@YOUR HANDLE] stays until the account is set. */
export function InstagramGrid() {
  return (
    <section aria-labelledby="ig-title" className="pt-[88px]">
      <div data-reveal className="flex flex-col items-center gap-[10px] px-6 pb-8 text-center">
        <p className={kicker}>Follow the story</p>
        <h2 id="ig-title" className="m-0 text-[28px] font-bold">
          [@YOUR HANDLE]
        </h2>
      </div>
      <div data-reveal className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-[2px]">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div key={n} className="flex aspect-square w-full items-center justify-center bg-slot-warm text-[11px] text-slot-text">
            Post {n}
          </div>
        ))}
      </div>
    </section>
  );
}
