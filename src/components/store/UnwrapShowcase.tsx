"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, RotateCcw, Sparkles, Star } from "lucide-react";
import type { Product, SiteConfig } from "@/lib/schemas";
import { CURTAIN_EASE, SILK_EASE } from "@/lib/motion";
import { formatMoney, safeImageSrc } from "@/lib/utils";

interface UnwrapShowcaseProps {
  site: SiteConfig;
  products: Product[];
  onOpenProduct: (product: Product) => void;
}

const DESKTOP_SLOTS = [
  { startX: 48, startY: 42, endY: 10, endRotate: -2.2 },
  { startX: 16, startY: 30, endY: -8, endRotate: -0.7 },
  { startX: -16, startY: 30, endY: -8, endRotate: 0.7 },
  { startX: -48, startY: 42, endY: 10, endRotate: 2.2 },
];

const STICKY_TOP_PX = 82;
const FULL_REVEAL_AT = 0.72;

/**
 * Interactive "Unwrap the Mithai Box" showcase modeled directly after
 * Petal & Parcel's scroll-scrubbed satin curtain stage:
 * - Header & hairline progress bar sit crisply ABOVE the doors (always readable).
 * - Both blush-silk parting doors blend a faded mithai hero photograph,
 *   script lettering, gold stitch line, and a centered royal plum wax seal.
 * - Mobile uses a tactile tap-to-unwrap curtain card with Replay button.
 */
export function UnwrapShowcase({
  site,
  products,
  onOpenProduct,
}: UnwrapShowcaseProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [mobileOpened, setMobileOpened] = useState(false);

  const items = products.slice(0, 4);

  useEffect(() => {
    const container = containerRef.current;
    const stage = stageRef.current;
    if (!container || !stage) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let rafId: number | null = null;

    const applyProgress = (p: number) => {
      const linear = Math.max(0, Math.min(1, p / FULL_REVEAL_AT));
      const eased = 1 - Math.pow(1 - linear, 3);
      stage.style.setProperty("--unwrap-p", p.toFixed(4));
      stage.style.setProperty("--unwrap-op", linear.toFixed(4));
      stage.style.setProperty("--unwrap-mv", eased.toFixed(4));
    };

    const update = () => {
      rafId = null;
      if (reducedMotion.matches) {
        applyProgress(1);
        return;
      }
      const rect = container.getBoundingClientRect();
      const scrollable = Math.max(
        1,
        container.offsetHeight - window.innerHeight + STICKY_TOP_PX
      );
      const raw = (STICKY_TOP_PX - rect.top) / scrollable;
      applyProgress(Math.max(0, Math.min(1, raw)));
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  if (items.length === 0) return null;

  const initialVars = {
    "--unwrap-p": "0",
    "--unwrap-op": "0",
    "--unwrap-mv": "0",
  } as CSSProperties;

  return (
    <section
      id="unwrap"
      aria-label="Unwrap our signature mithai box"
      className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 scroll-mt-24"
    >
      {/* ─── DESKTOP: Scroll-scrubbed Satin Curtain Reveal ─── */}
      <div ref={containerRef} className="relative hidden h-[165vh] lg:block">
        <div
          ref={stageRef}
          style={initialVars}
          className="sticky top-[82px] flex h-[calc(100vh-100px)] min-h-[620px] max-h-[780px] flex-col items-center justify-between overflow-hidden rounded-[28px] border border-[var(--color-border)] bg-gradient-to-b from-[#fffaf2] via-[var(--color-blush)]/65 to-[var(--color-peach)]/55 px-10 pt-9 pb-9 shadow-[0_24px_60px_-24px_rgba(87,37,56,0.14)]"
        >
          {/* Ambient radial glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.78)_0%,transparent_66%)]"
          />

          {/* Header ALWAYS visible & high-contrast above the doors */}
          <div className="relative z-30 shrink-0 text-center">
            <p className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] text-[var(--color-primary)] uppercase">
              <Sparkles className="w-3.5 h-3.5 text-[#c47a34]" />
              <span>Scroll to unwrap</span>
            </p>
            <h2 className="mt-2 font-promo text-[clamp(2rem,3.2vw,2.75rem)] font-normal leading-[1.1] text-[var(--color-primary)]">
              Inside the signature box
            </h2>
            <p className="mx-auto mt-1.5 max-w-lg text-sm text-[var(--color-text-muted)]">
              Keep scrolling to part the silk ribbon and peek at four crowd favourites.
            </p>

            {/* Hairline scroll-progress bar */}
            <div className="mx-auto mt-4 h-[3px] w-44 overflow-hidden rounded-full bg-white/85">
              <div
                style={{ transform: "scaleX(var(--unwrap-op))" }}
                className="h-full w-full origin-left rounded-full bg-[var(--color-primary)] will-change-transform"
              />
            </div>
          </div>

          {/* Inner rectangular unboxing stage with parting silk doors */}
          <div className="relative my-auto w-full max-w-[1060px] overflow-hidden rounded-[26px] border border-white/85 bg-white/60 px-7 py-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_20px_50px_rgba(87,37,56,0.09)] backdrop-blur-sm">
            {/* 4-column revealed product cards */}
            <div className="relative z-10 grid grid-cols-4 items-stretch gap-5">
              {items.map((product, idx) => {
                const slot = DESKTOP_SLOTS[idx % DESKTOP_SLOTS.length];
                const cardStyle: CSSProperties = {
                  opacity: "var(--unwrap-op)",
                  transform: `translate3d(calc((1 - var(--unwrap-mv)) * ${slot.startX}%), calc((1 - var(--unwrap-mv)) * ${slot.startY}px + var(--unwrap-mv) * ${slot.endY}px), 0) rotate(calc(var(--unwrap-mv) * ${slot.endRotate}deg)) scale(calc(0.86 + var(--unwrap-mv) * 0.14))`,
                };

                return (
                  <div
                    key={product.id}
                    style={cardStyle}
                    className="relative flex will-change-[transform,opacity] hover:z-30"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenProduct(product)}
                      className="group flex w-full cursor-pointer flex-col overflow-hidden rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] text-left shadow-[0_14px_34px_rgba(87,37,56,0.1)] transition-all duration-300 ease-out hover:-translate-y-1.5 hover:scale-[1.02] hover:shadow-[0_24px_48px_rgba(87,37,56,0.18)]"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--color-surface-muted)]">
                        <img
                          src={safeImageSrc(product.images[0])}
                          alt={product.name}
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        {product.badge && (
                          <span className="absolute top-2.5 left-2.5 rounded-full bg-[var(--color-butter)] px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-[var(--color-primary)]">
                            {product.badge}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-4">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-sans text-[15px] leading-snug font-bold text-[var(--color-primary)]">
                              {product.name}
                            </p>
                            <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)] opacity-70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </div>
                          <p className="mt-0.5 text-xs text-[var(--color-text-muted)] line-clamp-1">
                            {product.shortDescription}
                          </p>
                        </div>
                        <div className="mt-3 flex items-center justify-between border-t border-[var(--color-border)] pt-2.5 text-xs font-bold text-[var(--color-primary)] tabular-nums">
                          <span className="text-sm">
                            {formatMoney(product.variants[0]?.price ?? 0, site.brand.currency)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Star className="h-3 w-3 fill-current" />
                            {product.rating.toFixed(1)}
                          </span>
                        </div>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Left parting satin curtain door WITH faded mithai photograph */}
            <div
              aria-hidden="true"
              style={{
                transform: "translate3d(calc(var(--unwrap-mv) * -102%), 0, 0)",
              }}
              className="pointer-events-none absolute inset-y-0 left-0 z-20 flex w-[50.4%] items-center justify-end overflow-hidden border-r-[6px] border-[var(--color-primary)]/90 bg-gradient-to-br from-[#fff5ea] via-[#f7dde0] to-[#eccad0] shadow-[16px_0_40px_rgba(87,37,56,0.16)] will-change-transform"
            >
              <img
                src={safeImageSrc(site.hero.image)}
                alt=""
                className="absolute inset-0 h-full w-full object-cover object-left opacity-30 mix-blend-multiply"
              />
              <div className="absolute inset-y-0 right-5 w-[1px] bg-white/75" />
              <div className="relative z-10 pr-12 text-right">
                <p className="text-[10.5px] font-bold tracking-[0.2em] text-[var(--color-primary)]/85 uppercase">
                  Curated Box
                </p>
                <p className="font-sweet mt-1 text-5xl font-normal text-[var(--color-primary)]">
                  Unwrap
                </p>
              </div>
            </div>

            {/* Right parting satin curtain door WITH faded mithai photograph */}
            <div
              aria-hidden="true"
              style={{
                transform: "translate3d(calc(var(--unwrap-mv) * 102%), 0, 0)",
              }}
              className="pointer-events-none absolute inset-y-0 right-0 z-20 flex w-[50.4%] items-center justify-start overflow-hidden border-l-[6px] border-[var(--color-primary)]/90 bg-gradient-to-bl from-[#fff5ea] via-[#f7dde0] to-[#eccad0] shadow-[-16px_0_40px_rgba(87,37,56,0.16)] will-change-transform"
            >
              <img
                src={safeImageSrc(site.hero.image)}
                alt=""
                className="absolute inset-0 h-full w-full object-cover object-right opacity-30 mix-blend-multiply"
              />
              <div className="absolute inset-y-0 left-5 w-[1px] bg-white/75" />
              <div className="relative z-10 pl-12 text-left">
                <p className="text-[10.5px] font-bold tracking-[0.2em] text-[var(--color-primary)]/85 uppercase">
                  4 Signatures
                </p>
                <p className="font-sweet mt-1 text-5xl font-normal text-[var(--color-primary)]">
                  the sweetness
                </p>
              </div>
            </div>

            {/* Center royal plum wax seal */}
            <div
              aria-hidden="true"
              style={{
                opacity: "calc(1 - var(--unwrap-mv) * 1.45)",
                transform:
                  "translate(-50%, -50%) scale(calc(1 - var(--unwrap-mv) * 0.35))",
              }}
              className="pointer-events-none absolute top-1/2 left-1/2 z-30 flex h-20 w-20 flex-col items-center justify-center rounded-full border-4 border-[var(--color-butter)] bg-[var(--color-primary)] text-[var(--color-butter)] shadow-[0_14px_34px_rgba(87,37,56,0.38)] will-change-[transform,opacity]"
            >
              <span className="text-lg leading-none">✦</span>
              <span className="mt-1 text-[8.5px] font-bold uppercase tracking-[0.14em] text-white">
                Open
              </span>
            </div>
          </div>

          <p className="relative z-30 text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]/70">
            Click any box to quick view &amp; add to bag
          </p>
        </div>
      </div>

      {/* ─── MOBILE / TABLET: Tactile Tap-to-Unwrap Card ─── */}
      <div className="lg:hidden overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-gradient-to-b from-[#fffaf2] via-[var(--color-blush)]/60 to-[var(--color-peach)]/55 p-5 sm:p-7">
        <div className="flex items-start justify-between gap-3 mb-5">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-butter)] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--color-primary)]">
              <Sparkles className="w-3 h-3" />
              FESTIVE UNBOXING
            </span>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[var(--color-primary)]">
              Inside the signature box
            </h2>
          </div>
          {mobileOpened && (
            <button
              type="button"
              onClick={() => setMobileOpened(false)}
              className="btn-outline !py-1.5 !px-3 !text-xs shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Replay
            </button>
          )}
        </div>

        <div className="relative overflow-hidden rounded-[20px] min-h-[290px]">
          <div className="grid grid-cols-2 gap-3">
            {items.map((product, idx) => (
              <motion.button
                key={product.id}
                type="button"
                onClick={() => onOpenProduct(product)}
                initial={false}
                animate={
                  mobileOpened
                    ? { opacity: 1, y: 0, scale: 1 }
                    : { opacity: 0.35, y: 12, scale: 0.96 }
                }
                transition={{
                  duration: 0.45,
                  delay: mobileOpened ? idx * 0.06 : 0,
                  ease: SILK_EASE,
                }}
                className="overflow-hidden rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] text-left shadow-xs cursor-pointer"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[var(--color-surface-muted)]">
                  <img
                    src={safeImageSrc(product.images[0])}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-2.5">
                  <p className="font-display text-sm font-bold text-[var(--color-primary)] truncate">
                    {product.name}
                  </p>
                  <p className="text-xs font-bold text-[var(--color-text-muted)]">
                    {formatMoney(product.variants[0]?.price ?? 0, site.brand.currency)}
                  </p>
                </div>
              </motion.button>
            ))}
          </div>

          <AnimatePresence>
            {!mobileOpened && (
              <motion.button
                type="button"
                onClick={() => setMobileOpened(true)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 1.04 }}
                transition={{ duration: 0.45, ease: CURTAIN_EASE }}
                className="absolute inset-0 z-10 overflow-hidden flex flex-col items-center justify-center bg-gradient-to-br from-[#fff5ea] via-[#f7dde0] to-[#eccad0] cursor-pointer border-2 border-[var(--color-primary)]/25 rounded-[20px]"
              >
                <img
                  src={safeImageSrc(site.hero.image)}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover opacity-32 mix-blend-multiply"
                />
                <div className="relative z-10 flex flex-col items-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-[var(--color-butter)] bg-[var(--color-primary)] text-[var(--color-butter)] text-2xl shadow-lg mb-3">
                    ✦
                  </span>
                  <span className="font-display text-xl font-bold text-[var(--color-primary)]">
                    Tap the seal to unwrap
                  </span>
                  <span className="mt-1 text-xs text-[var(--color-primary)]/80 uppercase tracking-[0.12em] font-bold">
                    Reveal 4 signature treats
                  </span>
                </div>
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
