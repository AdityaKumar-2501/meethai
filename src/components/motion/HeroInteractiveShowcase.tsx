"use client";

import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { ArrowUpRight, Sparkles } from "lucide-react";
import type { Product, SiteConfig } from "@/lib/schemas";
import { SILK_EASE } from "@/lib/motion";
import { formatMoney, safeImageSrc } from "@/lib/utils";

interface HotspotSpec {
  id: string;
  productSlug: string;
  fallbackIndex: number;
  label: string;
  xPercent: string;
  yPercent: string;
  cardAlign: "left" | "right";
  cardVertical: "top" | "bottom";
}

const HOTSPOTS: HotspotSpec[] = [
  {
    id: "hs-katli",
    productSlug: "kaju-katli",
    fallbackIndex: 0,
    label: "Silver-leaf diamonds",
    xPercent: "38%",
    yPercent: "48%",
    cardAlign: "left",
    cardVertical: "bottom",
  },
  {
    id: "hs-ladoo",
    productSlug: "motichoor-ladoo",
    fallbackIndex: 1,
    label: "Pure ghee pearls",
    xPercent: "70%",
    yPercent: "42%",
    cardAlign: "right",
    cardVertical: "bottom",
  },
  {
    id: "hs-platter",
    productSlug: "the-joy-box",
    fallbackIndex: 2,
    label: "Gift the assortment",
    xPercent: "54%",
    yPercent: "76%",
    cardAlign: "right",
    cardVertical: "top",
  },
];

interface HeroInteractiveShowcaseProps {
  image: string;
  imageAlt: string;
  badgeText: string;
  currency: SiteConfig["brand"]["currency"];
  products: Product[];
  onOpenProduct: (product: Product) => void;
}

/**
 * Interactive Luxury Lookbook Hero Showcase:
 *  - Smooth spring-damped 3D perspective tilt responding to pointer position
 *  - Warm golden specular sheen gliding beneath the cursor
 *  - Shoppable pulsing hotspot pins anchored onto the mithai platter
 *    that preview and open real catalog items directly on hover or tap
 */
export function HeroInteractiveShowcase({
  image,
  imageAlt,
  badgeText,
  currency,
  products,
  onOpenProduct,
}: HeroInteractiveShowcaseProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawImgX = useMotionValue(0);
  const rawImgY = useMotionValue(0);
  const sheenX = useMotionValue(50);
  const sheenY = useMotionValue(50);
  const sheenOpacity = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, { stiffness: 180, damping: 24, mass: 0.6 });
  const rotateY = useSpring(rawRotateY, { stiffness: 180, damping: 24, mass: 0.6 });
  const imgX = useSpring(rawImgX, { stiffness: 160, damping: 24 });
  const imgY = useSpring(rawImgY, { stiffness: 160, damping: 24 });
  const smoothSheenOp = useSpring(sheenOpacity, { stiffness: 180, damping: 28 });

  const sheenBackground = useMotionTemplate`radial-gradient(360px circle at ${sheenX}% ${sheenY}%, rgba(255, 244, 214, 0.36), rgba(248, 230, 168, 0.12) 42%, transparent 72%)`;

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    rawRotateY.set((px - 0.5) * 6);
    rawRotateX.set((0.5 - py) * 5);
    rawImgX.set((0.5 - px) * 14);
    rawImgY.set((0.5 - py) * 12);
    sheenX.set(px * 100);
    sheenY.set(py * 100);
    sheenOpacity.set(1);
  };

  const handlePointerLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawImgX.set(0);
    rawImgY.set(0);
    sheenOpacity.set(0);
    setActiveId(null);
  };

  const resolveProduct = (spot: HotspotSpec): Product | undefined =>
    products.find((p) => p.slug === spot.productSlug) ?? products[spot.fallbackIndex];

  return (
    <div
      ref={frameRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest("[data-hotspot]")) {
          setActiveId(null);
        }
      }}
      className="relative aspect-[4/3] w-full [perspective:1100px] sm:aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[520px]"
    >
      <motion.div
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="relative h-full w-full overflow-hidden bg-[var(--color-blush)]"
      >
        <motion.img
          src={safeImageSrc(image)}
          alt={imageAlt}
          initial={{ scale: 1.12, opacity: 0.9 }}
          animate={{ scale: 1.07, opacity: 1 }}
          transition={{ duration: 1.1, ease: SILK_EASE }}
          style={{ x: imgX, y: imgY }}
          className="h-full w-full object-cover object-center will-change-transform select-none"
          draggable={false}
        />

        {/* Golden sunlit cursor sheen */}
        <motion.div
          aria-hidden="true"
          style={{ background: sheenBackground, opacity: smoothSheenOp }}
          className="pointer-events-none absolute inset-0 z-10 mix-blend-soft-light"
        />

        {/* Soft bottom vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-28 bg-gradient-to-t from-[#2d121d]/28 to-transparent"
        />

        {/* Corner edition badge */}
        <motion.span
          initial={{ opacity: 0, y: -10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.42, ease: SILK_EASE }}
          className="pointer-events-none absolute top-4 left-4 z-20 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-background)]/94 px-3.5 py-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-primary)] shadow-[0_10px_28px_rgba(45,25,32,0.16)] backdrop-blur-md"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#c47a34]" />
          {badgeText}
        </motion.span>

        {/* Shoppable lookbook hotspot pins */}
        {HOTSPOTS.map((spot) => {
          const product = resolveProduct(spot);
          if (!product) return null;
          const isOpen = activeId === spot.id;

          return (
            <div
              key={spot.id}
              data-hotspot="true"
              style={{ left: spot.xPercent, top: spot.yPercent }}
              onMouseEnter={() => setActiveId(spot.id)}
              onMouseLeave={() =>
                setActiveId((curr) => (curr === spot.id ? null : curr))
              }
              className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
            >
              <button
                type="button"
                aria-label={`Inspect ${product.name}`}
                aria-expanded={isOpen}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveId((curr) => (curr === spot.id ? null : spot.id));
                }}
                className="relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-full sm:h-9 sm:w-9"
              >
                <span className="absolute inset-0 animate-ping rounded-full bg-[var(--color-butter)]/75 [animation-duration:2.6s]" />
                <span
                  className={
                    isOpen
                      ? "relative flex h-6 w-6 scale-110 items-center justify-center rounded-full border-2 border-[var(--color-butter)] bg-[var(--color-primary)] shadow-[0_6px_18px_rgba(87,37,56,0.48)] transition-transform duration-200"
                      : "relative flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full border-2 border-white bg-[var(--color-primary)]/92 shadow-[0_6px_18px_rgba(45,25,32,0.35)] transition-transform duration-200 hover:scale-110"
                  }
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-butter)]" />
                </span>
              </button>

              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{
                      opacity: 0,
                      scale: 0.92,
                      y: spot.cardVertical === "bottom" ? -6 : 6,
                    }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{
                      opacity: 0,
                      scale: 0.94,
                      y: spot.cardVertical === "bottom" ? -4 : 4,
                    }}
                    transition={{ duration: 0.22, ease: SILK_EASE }}
                    className={[
                      "hidden sm:block absolute z-30 w-[228px] overflow-hidden rounded-2xl border border-white/80 bg-[var(--color-background)]/96 p-2.5 shadow-[0_20px_48px_rgba(45,25,32,0.28)] backdrop-blur-md",
                      spot.cardVertical === "bottom" ? "top-10" : "bottom-10",
                      spot.cardAlign === "right" ? "right-0" : "left-0",
                    ].join(" ")}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveId(null);
                        onOpenProduct(product);
                      }}
                      className="group flex w-full cursor-pointer items-center gap-2.5 text-left"
                    >
                      <img
                        src={safeImageSrc(product.images[0])}
                        alt={product.name}
                        className="h-12 w-12 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[9.5px] font-bold uppercase tracking-[0.1em] text-[#a66224]">
                          {spot.label}
                        </p>
                        <p className="truncate font-display text-[14px] font-bold text-[var(--color-primary)]">
                          {product.name}
                        </p>
                        <p className="flex items-center justify-between text-[12px] font-bold text-[var(--color-primary)] tabular-nums">
                          <span>
                            {formatMoney(product.variants[0]?.price ?? 0, currency)}
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </p>
                      </div>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}

        {/* Mobile-safe centered hotspot preview card */}
        <AnimatePresence>
          {activeId && (() => {
            const activeSpot = HOTSPOTS.find((s) => s.id === activeId);
            const activeProd = activeSpot ? resolveProduct(activeSpot) : undefined;
            if (!activeSpot || !activeProd) return null;
            return (
              <motion.div
                key={activeSpot.id}
                data-hotspot="true"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.22, ease: SILK_EASE }}
                className="sm:hidden absolute inset-x-3 bottom-3 z-30 rounded-2xl border border-white/85 bg-[var(--color-background)]/96 p-2.5 shadow-[0_18px_40px_rgba(45,25,32,0.3)] backdrop-blur-md"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveId(null);
                    onOpenProduct(activeProd);
                  }}
                  className="flex w-full cursor-pointer items-center gap-3 text-left"
                >
                  <img
                    src={safeImageSrc(activeProd.images[0])}
                    alt={activeProd.name}
                    className="h-12 w-12 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[9.5px] font-bold uppercase tracking-[0.1em] text-[#a66224]">
                      {activeSpot.label}
                    </p>
                    <p className="truncate font-display text-[15px] font-bold text-[var(--color-primary)]">
                      {activeProd.name}
                    </p>
                  </div>
                  <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-[var(--color-primary)] px-3 py-1.5 text-xs font-bold text-[var(--color-primary-foreground)]">
                    {formatMoney(activeProd.variants[0]?.price ?? 0, currency)}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              </motion.div>
            );
          })()}
        </AnimatePresence>

        {/* Quiet interactive hint */}
        <span className={`${activeId ? "hidden sm:inline-flex" : "inline-flex"} pointer-events-none absolute right-3.5 bottom-3.5 z-10 rounded-full bg-[var(--color-background)]/86 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--color-primary)] backdrop-blur-md`}>
          Hover or tap pins
        </span>
      </motion.div>
    </div>
  );
}
