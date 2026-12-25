"use client";

interface MarqueeBandProps {
  items: string[];
}

/**
 * Full-bleed edge-to-edge tilted royal satin-ribbon marquee spanning 100%
 * of the viewport width with gold-stitched double hairlines and pause-on-hover.
 */
export function MarqueeBand({ items }: MarqueeBandProps) {
  const repeated = [...items, ...items, ...items, ...items, ...items, ...items];

  return (
    <div className="relative z-20 w-full overflow-x-clip py-5 sm:py-7">
      <div
        aria-label="Store highlights"
        className="-mx-8 -rotate-[1.1deg] bg-[var(--color-primary)] py-2 sm:py-3.5 shadow-[0_14px_34px_-8px_rgba(87,37,56,0.34)]"
      >
        <div className="border-y border-[var(--color-butter)]/35 py-2 sm:py-2.5">
          <div className="animate-marquee items-center">
            {repeated.map((item, idx) => (
              <div
                key={`${item}-${idx}`}
                className="flex shrink-0 items-center gap-5 px-3 sm:gap-9 sm:px-5"
              >
                <span
                  className={
                    idx % 2 === 0
                      ? "font-promo text-[1.02rem] sm:text-[1.32rem] font-normal tracking-[0.02em] text-[var(--color-background)]"
                      : "font-sweet text-[1.35rem] sm:text-[1.78rem] font-normal tracking-[0.02em] text-[var(--color-butter)]"
                  }
                >
                  {item}
                </span>
                <span
                  aria-hidden="true"
                  className="text-[11px] sm:text-sm text-[var(--color-butter)]/85"
                >
                  ✦
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
