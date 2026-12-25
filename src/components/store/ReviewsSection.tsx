"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useInView } from "framer-motion";
import {
  ArrowUpRight,
  BadgeCheck,
  Camera,
  ChevronLeft,
  ChevronRight,
  Eye,
  Heart,
  Pause,
  Play,
  Quote,
  Star,
  X,
} from "lucide-react";
import type { Product, SiteConfig } from "@/lib/schemas";
import { cn, safeImageSrc } from "@/lib/utils";
import { SILK_EASE, SOFT_VIEWPORT, TACTILE_SPRING } from "@/lib/motion";

interface EnrichedReview {
  id: string;
  rating: number;
  quote: string;
  author: string;
  location: string;
  initials: string;
  avatarBg: string;
  tag: string;
  dateLabel: string;
  productName: string;
  productSlug?: string;
  photo: string;
  helpfulBase: number;
}

interface StatSpec {
  id: string;
  value: number;
  decimals?: number;
  suffix: string;
  label: string;
  sublabel: string;
}

const STATS: StatSpec[] = [
  { id: "orders", value: 4800, suffix: "+", label: "Boxes Delivered", sublabel: "Across 18+ cities" },
  { id: "rating", value: 4.9, decimals: 1, suffix: "/5", label: "Average Rating", sublabel: "From verified buyers" },
  { id: "repeat", value: 94, suffix: "%", label: "Repeat Orders", sublabel: "Come back every season" },
  { id: "fresh", value: 24, suffix: "h", label: "Batch to Dispatch", sublabel: "Always freshly crafted" },
];

const AVATAR_TONES = ["#f6cdbb", "#f1d2d4", "#d8e6c8", "#f8e6a8"];
const TAG_CYCLE = ["Mithai", "Gift Hampers", "Namkeen"];
const DATES = ["2 days ago", "This week", "Last week", "3 days ago", "2 weeks ago", "This month"];

function CountUpStat({ stat }: { stat: StatSpec }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [display, setDisplay] = useState("0");

  useEffect(() => {
    if (!inView) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const format = (v: number) =>
      stat.decimals ? v.toFixed(stat.decimals) : Math.round(v).toLocaleString("en-IN");

    if (reduced) {
      setDisplay(format(stat.value));
      return;
    }

    const duration = 1100;
    const start = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(format(stat.value * eased));
      if (progress < 1) frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [inView, stat.value, stat.decimals]);

  return (
    <div ref={ref} className="flex flex-col items-start sm:items-center sm:text-center">
      <p className="font-display text-[clamp(1.85rem,3.4vw,2.75rem)] font-bold leading-none tracking-[-0.025em] text-[var(--color-primary)] tabular-nums">
        {display}
        <span className="text-[#c47a34]">{stat.suffix}</span>
      </p>
      <p className="mt-2 text-xs font-bold tracking-[0.06em] text-[var(--color-primary)] uppercase">
        {stat.label}
      </p>
      <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">{stat.sublabel}</p>
    </div>
  );
}

/**
 * Interactive Editorial Reviews Stage inspired directly by Petal & Parcel:
 *  - Rectangular white Stats Strip with animated count-up & live browsing pill
 *  - Filter tabs with sliding Framer Motion `layoutId` pill
 *  - Featured Love Note spotlight card with tilted Polaroid photo (tap to zoom),
 *    verified badge, interactive Helpful ♥ toggle, and direct link to product
 *  - Horizontal snap-scrolling card deck synced with counter, progress bar,
 *    auto-play toggle, arrows, and pagination dots
 */
export function ReviewsSection({
  site,
  products,
}: {
  site: SiteConfig;
  products: Product[];
}) {
  const reviews = useMemo<EnrichedReview[]>(() => {
    const raw = site.homeSections.testimonials.items;
    return raw.map((item, idx) => {
      const matched =
        products.find((p) =>
          item.quote.toLowerCase().includes(p.name.toLowerCase().split(" ")[0])
        ) ?? products[idx % Math.max(1, products.length)];
      const initials = item.author
        .split(" ")
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
      return {
        ...item,
        initials,
        avatarBg: AVATAR_TONES[idx % AVATAR_TONES.length],
        tag:
          matched?.category === "gift-hampers"
            ? "Gift Hampers"
            : matched?.category === "namkeen"
              ? "Namkeen"
              : TAG_CYCLE[idx % TAG_CYCLE.length],
        dateLabel: DATES[idx % DATES.length],
        productName: matched?.name ?? "Signature Box",
        productSlug: matched?.slug,
        photo: matched?.images[0] ?? site.hero.image,
        helpfulBase: 16 + ((idx * 7) % 21),
      };
    });
  }, [site.homeSections.testimonials.items, site.hero.image, products]);

  const filterOptions = useMemo(() => {
    const tags = Array.from(new Set(reviews.map((r) => r.tag)));
    return [
      { id: "all", label: "All notes" },
      ...tags.map((t) => ({ id: t, label: t })),
    ];
  }, [reviews]);

  const [liveCount, setLiveCount] = useState(38);
  const [filter, setFilter] = useState("all");
  const [selectedId, setSelectedId] = useState(reviews[0]?.id ?? "");
  const [autoPlay, setAutoPlay] = useState(false);
  const [hoveredStage, setHoveredStage] = useState(false);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [lightboxReview, setLightboxReview] = useState<EnrichedReview | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const trackRef = useRef<HTMLDivElement>(null);

  const filteredReviews = useMemo(() => {
    if (filter === "all") return reviews;
    return reviews.filter((r) => r.tag === filter);
  }, [reviews, filter]);

  const activeIndex = useMemo(() => {
    const idx = filteredReviews.findIndex((r) => r.id === selectedId);
    return idx >= 0 ? idx : 0;
  }, [filteredReviews, selectedId]);

  const activeReview = filteredReviews[activeIndex] ?? filteredReviews[0];
  const totalReviews = filteredReviews.length;

  useEffect(() => {
    const id = window.setInterval(() => {
      setLiveCount((curr) => {
        const delta = Math.random() > 0.5 ? 1 : -1;
        return Math.max(24, Math.min(64, curr + delta));
      });
    }, 6500);
    return () => window.clearInterval(id);
  }, []);

  const scrollToCard = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const cards = track.querySelectorAll<HTMLElement>("[data-review-card]");
    const target = cards[index];
    if (!target) return;
    track.scrollTo({
      left: Math.max(0, target.offsetLeft - track.offsetLeft - 12),
      behavior: "smooth",
    });
  };

  useEffect(() => {
    if (!autoPlay || hoveredStage || totalReviews <= 1) return;
    const timer = window.setInterval(() => {
      const nextIdx = (activeIndex + 1) % totalReviews;
      const nextItem = filteredReviews[nextIdx];
      if (nextItem) {
        setSelectedId(nextItem.id);
        scrollToCard(nextIdx);
      }
    }, 3800);
    return () => window.clearInterval(timer);
  }, [autoPlay, hoveredStage, activeIndex, totalReviews, filteredReviews]);

  const syncScrollMetrics = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, track.scrollLeft / maxScroll)) : 1;
    setScrollProgress(ratio);
    setCanPrev(track.scrollLeft > 8);
    setCanNext(track.scrollLeft < maxScroll - 8);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let rafId: number | null = null;
    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        syncScrollMetrics();
      });
    };
    syncScrollMetrics();
    track.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      track.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [syncScrollMetrics, filteredReviews.length]);

  const handleSelectIndex = (index: number) => {
    const clamped = (index + totalReviews) % totalReviews;
    const item = filteredReviews[clamped];
    if (!item) return;
    setSelectedId(item.id);
    scrollToCard(clamped);
  };

  const toggleLike = (id: string) => {
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleFilterChange = (nextFilter: string) => {
    setFilter(nextFilter);
    const nextList =
      nextFilter === "all" ? reviews : reviews.filter((r) => r.tag === nextFilter);
    if (nextList[0]) setSelectedId(nextList[0].id);
    trackRef.current?.scrollTo({ left: 0, behavior: "smooth" });
  };

  const activeLiked = activeReview ? likedIds.includes(activeReview.id) : false;
  const activeHelpfulCount = activeReview
    ? activeReview.helpfulBase + (activeLiked ? 1 : 0)
    : 0;

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
    >
      {/* Stats Strip (rectangular white editorial band) */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={SOFT_VIEWPORT}
        transition={{ duration: 0.65, ease: SILK_EASE }}
        className="overflow-hidden rounded-[26px] border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-8 shadow-[0_14px_40px_rgba(87,37,56,0.05)] sm:rounded-[28px] sm:px-10 sm:py-10"
      >
        <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] pb-5">
          <p className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] text-[var(--color-primary)] uppercase">
            <span aria-hidden="true">✦</span>
            <span>{site.homeSections.testimonials.eyebrow}</span>
          </p>

          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-blush)]/65 px-3.5 py-1.5 text-xs font-medium text-[var(--color-primary)]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--color-primary)] opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--color-primary)]" />
            </span>
            <Eye className="h-3.5 w-3.5" />
            <span className="tabular-nums">
              <strong>{liveCount}</strong> people browsing right now
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-7 md:grid-cols-4">
          {STATS.map((stat) => (
            <CountUpStat key={stat.id} stat={stat} />
          ))}
        </div>
      </motion.div>

      {/* Reviews Header + Sliding Filter Tabs */}
      <div className="mt-14 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <p className="text-[11px] font-bold tracking-[0.18em] text-[var(--color-primary)] uppercase">
            ✦ Love Notes &amp; Snapshots
          </p>
          <h2
            id="reviews-heading"
            className="mt-2 font-display text-[clamp(2rem,3.6vw,2.75rem)] font-bold leading-[1.12] tracking-[-0.02em] text-[var(--color-primary)]"
          >
            {site.homeSections.testimonials.title}
          </h2>
          <p className="mt-2 max-w-md text-sm text-[var(--color-text-muted)]">
            Real notes from families, hosts, and chai-time regulars across India.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter customer reviews"
          className="flex flex-wrap items-center gap-2"
        >
          {filterOptions.map((opt) => {
            const isActive = filter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleFilterChange(opt.id)}
                className={cn(
                  "relative inline-flex h-8 cursor-pointer items-center rounded-full px-3.5 text-xs font-bold transition-colors",
                  isActive
                    ? "text-[var(--color-primary-foreground)]"
                    : "border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="reviews-filter-pill"
                    transition={TACTILE_SPRING}
                    className="absolute inset-0 rounded-full bg-[var(--color-primary)] shadow-[0_6px_14px_rgba(87,37,56,0.2)]"
                  />
                )}
                <span className="relative z-10">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Featured Interactive Love Note Spotlight Card */}
      {activeReview && (
        <div
          onMouseEnter={() => setHoveredStage(true)}
          onMouseLeave={() => setHoveredStage(false)}
          className="relative mt-7 overflow-hidden rounded-[26px] border border-[var(--color-border)] bg-gradient-to-br from-[#fffaf2] via-[var(--color-blush)]/55 to-[var(--color-peach)]/45 p-5 shadow-[0_20px_54px_rgba(87,37,56,0.08)] sm:mt-8 sm:rounded-[30px] sm:p-8 lg:p-10"
        >
          <Quote
            aria-hidden="true"
            className="pointer-events-none absolute -top-3 right-5 h-28 w-28 rotate-12 text-[var(--color-primary)]/[0.06] sm:h-36 sm:w-36"
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={activeReview.id}
              initial={{ opacity: 0, y: 14, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.99 }}
              transition={{ duration: 0.36, ease: SILK_EASE }}
              className="relative z-10 grid items-center gap-6 sm:gap-9 md:grid-cols-[38%_62%]"
            >
              {/* Tilted Polaroid Snapshot */}
              <button
                type="button"
                onClick={() => setLightboxReview(activeReview)}
                className="group relative mx-auto w-full max-w-[350px] cursor-pointer rounded-[18px] bg-white p-2.5 pb-6 shadow-[0_20px_48px_rgba(87,37,56,0.16)] transition-all duration-500 ease-out hover:rotate-0 hover:scale-[1.02] md:-rotate-[2deg]"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-[12px] bg-[var(--color-surface-muted)]">
                  <img
                    src={safeImageSrc(activeReview.photo)}
                    alt={`${activeReview.productName} shared by ${activeReview.author}`}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-white/92 px-2.5 py-1 text-[10px] font-bold text-[var(--color-primary)] shadow-sm backdrop-blur-sm">
                    <Camera className="h-3 w-3" />
                    Tap to zoom
                  </span>
                </div>
                <p className="font-sweet mt-3 text-center text-2xl font-normal text-[var(--color-primary)]">
                  {activeReview.productName}
                </p>
              </button>

              {/* Editorial Note Copy */}
              <div className="flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <div
                      className="flex items-center gap-1"
                      aria-label={`${activeReview.rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className="h-4 w-4 fill-[var(--color-primary)] text-[var(--color-primary)]"
                        />
                      ))}
                    </div>
                    <span className="rounded-full border border-[var(--color-primary)]/20 bg-white/90 px-3 py-0.5 text-[11px] font-bold tracking-[0.06em] text-[var(--color-primary)] uppercase">
                      {activeReview.dateLabel} · {activeReview.tag}
                    </span>
                  </div>

                  <blockquote className="mt-5 font-display italic text-[clamp(1.2rem,2.2vw,1.6rem)] leading-[1.52] text-[var(--color-primary)]">
                    “{activeReview.quote}”
                  </blockquote>
                </div>

                {/* Author + Helpful ♥ + View Treat link */}
                <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--color-primary)]/15 pt-5">
                  <div className="flex items-center gap-3">
                    <span
                      style={{ backgroundColor: activeReview.avatarBg }}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-white text-sm font-bold text-[var(--color-primary)] shadow-sm"
                    >
                      {activeReview.initials}
                    </span>
                    <div>
                      <p className="flex items-center gap-1.5 text-sm font-bold text-[var(--color-primary)]">
                        <span>{activeReview.author}</span>
                        <BadgeCheck className="h-4 w-4 text-[var(--color-primary)]" />
                      </p>
                      <p className="text-xs text-[var(--color-text-muted)]">
                        {activeReview.location} · Ordered{" "}
                        <span className="font-semibold text-[var(--color-primary)]">
                          {activeReview.productName}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.9 }}
                      onClick={() => toggleLike(activeReview.id)}
                      aria-pressed={activeLiked}
                      className={cn(
                        "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold transition-colors",
                        activeLiked
                          ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white shadow-[0_6px_16px_rgba(87,37,56,0.2)]"
                          : "border-[var(--color-border)] bg-white/90 text-[var(--color-primary)] hover:bg-white"
                      )}
                    >
                      <Heart
                        className={cn("h-3.5 w-3.5", activeLiked && "scale-110 fill-white")}
                      />
                      <span className="tabular-nums">{activeHelpfulCount}</span>
                    </motion.button>

                    {activeReview.productSlug && (
                      <Link
                        href={`/products/${activeReview.productSlug}`}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white/95 px-4 text-xs font-bold text-[var(--color-primary)] shadow-sm transition hover:bg-[var(--color-primary)] hover:text-white"
                      >
                        <span>Shop this</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {/* Horizontal Deck Toolbar */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-[var(--color-primary)] tabular-nums">
            {String(activeIndex + 1).padStart(2, "0")} /{" "}
            {String(totalReviews).padStart(2, "0")}
          </span>
          <div className="h-[3px] w-24 overflow-hidden rounded-full bg-[var(--color-border)] sm:w-32">
            <div
              style={{
                transform: `scaleX(${Math.max(1 / Math.max(1, totalReviews), scrollProgress)})`,
              }}
              className="h-full w-full origin-left rounded-full bg-[var(--color-primary)] transition-transform duration-150 ease-out"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setHoveredStage(false);
              setAutoPlay((prev) => !prev);
            }}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[11px] font-bold text-[var(--color-primary)] transition hover:bg-[var(--color-blush)]/60"
          >
            {autoPlay ? (
              <>
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--color-primary)]" />
                <Pause className="h-3 w-3" />
                <span>{hoveredStage ? "Paused" : "Pause"}</span>
              </>
            ) : (
              <>
                <Play className="h-3 w-3" />
                <span>Auto-play</span>
              </>
            )}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleSelectIndex(activeIndex - 1)}
            disabled={!canPrev && activeIndex === 0}
            aria-label="Previous review"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-primary)] transition hover:bg-[var(--color-blush)]/60 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => handleSelectIndex(activeIndex + 1)}
            disabled={!canNext && activeIndex >= totalReviews - 1}
            aria-label="Next review"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-primary)] transition hover:bg-[var(--color-blush)]/60 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Snap-Scrolling Selector Deck */}
      <div className="relative mt-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 hidden w-12 bg-gradient-to-l from-[var(--color-background)] to-transparent sm:block"
        />

        <div
          ref={trackRef}
          className="flex snap-x snap-mandatory gap-3.5 overflow-x-auto pt-1 pb-4 no-scrollbar sm:gap-4 sm:pr-10"
        >
          {filteredReviews.map((review, index) => {
            const isSelected = review.id === activeReview?.id;
            return (
              <button
                key={review.id}
                type="button"
                data-review-card="true"
                onClick={() => handleSelectIndex(index)}
                className={cn(
                  "flex w-[78vw] max-w-[285px] shrink-0 cursor-pointer snap-start items-start gap-3 rounded-[18px] border p-4 text-left transition-all duration-300 sm:w-[290px] sm:max-w-none",
                  isSelected
                    ? "border-[var(--color-primary)] bg-[var(--color-surface)] shadow-[0_14px_34px_rgba(87,37,56,0.12)] ring-1 ring-[var(--color-primary)]/15"
                    : "border-[var(--color-border)] bg-[var(--color-surface)]/80 hover:-translate-y-0.5 hover:bg-[var(--color-surface)]"
                )}
              >
                <img
                  src={safeImageSrc(review.photo)}
                  alt={review.productName}
                  className="h-12 w-12 shrink-0 rounded-[11px] object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-[13px] font-bold text-[var(--color-primary)]">
                      {review.author}
                    </p>
                    <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-bold text-[var(--color-primary)]">
                      <Star className="h-2.5 w-2.5 fill-current" />
                      {review.rating}
                    </span>
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-[12px] leading-snug text-[var(--color-text-muted)]">
                    “{review.quote}”
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-2 flex items-center justify-center gap-1.5">
          {filteredReviews.map((review, index) => (
            <button
              key={review.id}
              type="button"
              aria-label={`View review ${index + 1}`}
              onClick={() => handleSelectIndex(index)}
              className={cn(
                "h-2 cursor-pointer rounded-full transition-all duration-300",
                index === activeIndex
                  ? "w-6 bg-[var(--color-primary)]"
                  : "w-2 bg-[var(--color-border)] hover:bg-[var(--color-primary)]/50"
              )}
            />
          ))}
        </div>
      </div>

      {/* Tap-to-zoom lightbox */}
      <AnimatePresence>
        {lightboxReview && (
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxReview(null)}
            className="fixed inset-0 z-50 bg-[#2e0c18]/50 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xl overflow-hidden rounded-[24px] bg-[var(--color-surface)] border border-[var(--color-border)] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightboxReview(null)}
                aria-label="Close photo"
                className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full bg-white/90 flex items-center justify-center text-[var(--color-primary)] shadow-sm cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <img
                src={safeImageSrc(lightboxReview.photo)}
                alt={lightboxReview.productName}
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="p-6">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-[var(--color-primary)]">
                    {lightboxReview.author}{" "}
                    <span className="font-normal text-[var(--color-text-muted)]">
                      · {lightboxReview.location}
                    </span>
                  </p>
                  <span className="rounded-full bg-[var(--color-blush)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--color-primary)]">
                    {lightboxReview.productName}
                  </span>
                </div>
                <p className="mt-2.5 font-display italic text-base text-[var(--color-primary)]">
                  “{lightboxReview.quote}”
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
