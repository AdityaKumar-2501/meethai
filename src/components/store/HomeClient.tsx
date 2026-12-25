"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { Category, Product, SiteConfig } from "@/lib/schemas";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { FadeUp, StaggerGrid, StaggerItem } from "@/components/ui/Motion";
import { ProductCard } from "@/components/store/ProductCard";
import { HeroInteractiveShowcase } from "@/components/motion/HeroInteractiveShowcase";
import { RevealText } from "@/components/motion/RevealText";
import { MarqueeBand } from "@/components/motion/MarqueeBand";
import { ParallaxFrame } from "@/components/motion/ParallaxFrame";
import { PromoBannerArt } from "@/components/motion/PromoBannerArt";
import { PromiseCardArt, type PromiseMotif } from "@/components/motion/PromiseCardArt";
import { UnwrapShowcase } from "@/components/store/UnwrapShowcase";
import { ReviewsSection } from "@/components/store/ReviewsSection";
import { useStore } from "@/components/providers/StoreProvider";
import { safeImageSrc, toneBgClass } from "@/lib/utils";

const HERO_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function HomeClient({
  site,
  categories,
  bestsellers,
}: {
  site: SiteConfig;
  categories: Category[];
  bestsellers: Product[];
}) {
  const { openQuickView, products: allProducts } = useStore();
  const [hoveredPromiseIdx, setHoveredPromiseIdx] = useState<number | null>(null);
  const promiseMotifs: PromiseMotif[] = ["ripples", "starburst", "lattice"];

  const marqueeItems = [
    ...site.benefitsStrip.map((b) =>
      b.text.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase())
    ),
    "Freshly Made Every Morning",
    "Festive Gift Hampers",
  ];

  return (
    <div className="pt-5 sm:pt-7 pb-10 space-y-12 sm:space-y-16 overflow-x-clip">
      {/* HERO — full-bleed bottom image */}
      <section aria-label="Featured collection" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[26px] sm:rounded-[30px] bg-[var(--color-blush)] border border-[var(--color-border)] grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-[0_24px_60px_-26px_rgba(87,37,56,0.22)]">
          {/* Left copy column */}
          <div className="lg:col-span-5 p-5 sm:p-11 lg:p-12 xl:p-14 flex flex-col justify-center">
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: HERO_EASE }}
              className="inline-flex items-center gap-1.5 w-fit px-3 sm:px-3.5 py-1.5 rounded-full bg-[var(--color-butter)] text-[var(--color-primary)] text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.11em]"
            >
              <BrandIcon name="sparkle" className="w-3 h-3" />
              {site.hero.badge}
            </motion.span>

            <h1 className="mt-4 sm:mt-5 font-promo text-[2.2rem] sm:text-[3.35rem] lg:text-[3.65rem] font-normal leading-[1.04] text-[var(--color-primary)]">
              <RevealText delay={0.08}>{site.hero.titleLead}</RevealText>
              <RevealText delay={0.2} className="font-sweet text-[1.12em] font-normal text-[var(--color-primary)]">
                {site.hero.titleItalic}
              </RevealText>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.28, ease: HERO_EASE }}
              className="mt-3 sm:mt-4 text-[0.95rem] sm:text-[1.02rem] text-[var(--color-primary)]/80 max-w-md leading-relaxed"
            >
              {site.hero.subtitle}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.38, ease: HERO_EASE }}
              className="mt-5 sm:mt-7 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-4"
            >
              <Link href={site.hero.primaryCta.href} className="btn-primary !px-6 !py-3 min-h-[46px]">
                {site.hero.primaryCta.label}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#unwrap"
                className="text-sm font-semibold text-[var(--color-primary)] hover:opacity-75 transition-opacity inline-flex items-center justify-center sm:justify-start gap-1 py-2.5 min-h-[44px] underline-offset-4 hover:underline"
              >
                Unwrap the box
                <span aria-hidden="true">›</span>
              </a>
            </motion.div>
          </div>

          {/* Right 3D tilt & hotspot showcase stretching edge-to-edge vertically */}
          <div className="lg:col-span-7 h-full">
            <HeroInteractiveShowcase
              image={site.hero.image}
              imageAlt={site.hero.imageAlt}
              badgeText={site.hero.imageLabel || "01 / THE MITHAI EDIT"}
              currency={site.brand.currency}
              products={allProducts}
              onOpenProduct={openQuickView}
            />
          </div>
        </div>
      </section>

      {/* FULL-BLEED 100vw TILTED SATIN MARQUEE RIBBON */}
      <MarqueeBand items={marqueeItems} />

      {/* 01 / SHOP BY CATEGORY — framed rectangular box */}
      <section aria-labelledby="categories-heading" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[22px] sm:rounded-[30px] border border-[var(--color-border)] bg-[var(--color-surface)]/85 p-4 sm:p-9 lg:p-10 shadow-[0_14px_40px_-24px_rgba(87,37,56,0.12)]">
          <FadeUp className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
                {site.homeSections.categories.eyebrow}
              </p>
              <h2
                id="categories-heading"
                className="mt-1 font-display text-3xl sm:text-[2.35rem] font-bold text-[var(--color-primary)] leading-tight"
              >
                {site.homeSections.categories.title}
              </h2>
            </div>
            <p className="text-sm text-[var(--color-text-muted)]">
              {site.homeSections.categories.caption}
            </p>
          </FadeUp>

          <StaggerGrid className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
            {categories.map((cat, idx) => (
              <StaggerItem
                key={cat.id}
                className={
                  idx === categories.length - 1 && categories.length % 2 === 1
                    ? "col-span-2 sm:col-span-1"
                    : ""
                }
              >
                <Link
                  href={`/shop?category=${cat.slug}`}
                  className={`group block rounded-[var(--radius-card)] p-2.5 sm:p-3 transition-transform duration-300 hover:-translate-y-1 ${toneBgClass(cat.tone)}`}
                >
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-[calc(var(--radius-card)-0.35rem)] bg-white/40">
                    <img
                      src={safeImageSrc(cat.image)}
                      alt={cat.name}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </div>
                  <p className="mt-2.5 mb-0.5 text-center text-sm font-bold text-[var(--color-primary)] inline-flex w-full items-center justify-center gap-1">
                    {cat.name}
                    <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">›</span>
                  </p>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* INTERACTIVE UNWRAP THE MITHAI BOX SHOWCASE */}
      <UnwrapShowcase
        site={site}
        products={bestsellers}
        onOpenProduct={openQuickView}
      />

      {/* 02 / BESTSELLERS — framed rectangular blush-cream box */}
      <section aria-labelledby="bestsellers-heading" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[22px] sm:rounded-[30px] border border-[var(--color-border)] bg-gradient-to-b from-[var(--color-surface-muted)]/75 to-[var(--color-surface)] p-4 sm:p-9 lg:p-10 shadow-[0_14px_40px_-24px_rgba(87,37,56,0.12)]">
          <FadeUp className="flex items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
                {site.homeSections.bestsellers.eyebrow}
              </p>
              <h2
                id="bestsellers-heading"
                className="mt-1 font-display text-3xl sm:text-[2.35rem] font-bold text-[var(--color-primary)] leading-tight"
              >
                {site.homeSections.bestsellers.title}
              </h2>
            </div>
            <Link
              href={site.homeSections.bestsellers.ctaHref}
              className="btn-outline !text-xs sm:!text-sm shrink-0"
            >
              {site.homeSections.bestsellers.ctaLabel} ›
            </Link>
          </FadeUp>

          <StaggerGrid className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {bestsellers.slice(0, 4).map((product) => (
              <StaggerItem key={product.id} className="h-full">
                <ProductCard product={product} />
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* PROMO / FESTIVE GIFT BANNER WITH ALGORITHMIC RANGOLI CANVAS */}
      <FadeUp className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <section className="relative overflow-hidden rounded-[26px] sm:rounded-[30px] bg-[var(--color-primary)] text-[var(--color-primary-foreground)] grid grid-cols-1 lg:grid-cols-12 shadow-[0_18px_45px_-25px_rgba(87,37,56,0.55)]">
          <div className="relative lg:col-span-6 p-6 sm:p-11 lg:p-14 flex flex-col justify-center overflow-hidden">
            <PromoBannerArt />
            <div className="relative z-10">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-butter)]">
                <BrandIcon name="sparkle" className="w-3 h-3" />
                {site.homeSections.promoBanner.badge}
              </span>
              <h2 className="mt-3 font-promo text-3xl sm:text-[2.65rem] lg:text-[3rem] font-normal leading-[1.06] tracking-[0.01em]">
                {site.homeSections.promoBanner.title}
              </h2>
              <p className="mt-3.5 text-sm sm:text-base text-white/82 max-w-md leading-relaxed">
                {site.homeSections.promoBanner.subtitle}
              </p>
              <div className="mt-7">
                <Link
                  href={site.homeSections.promoBanner.ctaHref}
                  className="group inline-flex items-center gap-2 rounded-full bg-[var(--color-butter)] text-[var(--color-primary)] font-bold text-sm px-6 py-3 min-h-[46px] hover:brightness-95 transition-all shadow-[0_10px_24px_-12px_rgba(248,230,168,0.65)]"
                >
                  {site.homeSections.promoBanner.ctaLabel}
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </div>
          <ParallaxFrame offset={24} className="lg:col-span-6 min-h-[260px] sm:min-h-[360px]">
            <img
              src={safeImageSrc(site.homeSections.promoBanner.image)}
              alt={site.homeSections.promoBanner.imageAlt}
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </ParallaxFrame>
        </section>
      </FadeUp>

      {/* 03 / WHY CHOOSE US — animated generative motif cards */}
      <section aria-labelledby="promises-heading" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[22px] sm:rounded-[30px] border border-[var(--color-border)] bg-[var(--color-surface)]/85 p-4 sm:p-9 lg:p-10 shadow-[0_14px_40px_-24px_rgba(87,37,56,0.12)]">
          <FadeUp className="mb-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
              {site.homeSections.promises.eyebrow}
            </p>
            <h2
              id="promises-heading"
              className="mt-1 font-display text-3xl sm:text-[2.35rem] font-bold text-[var(--color-primary)] leading-tight"
            >
              {site.homeSections.promises.title}
            </h2>
          </FadeUp>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {site.homeSections.promises.items.map((item, idx) => {
              const isHovered = hoveredPromiseIdx === idx;
              return (
                <StaggerItem key={item.title}>
                  <motion.div
                    onMouseEnter={() => setHoveredPromiseIdx(idx)}
                    onMouseLeave={() => setHoveredPromiseIdx(null)}
                    whileHover={{ y: -5 }}
                    transition={{ type: "spring", stiffness: 320, damping: 24 }}
                    className={`group relative overflow-hidden h-full flex flex-col rounded-[var(--radius-card)] border border-[var(--color-primary)]/10 p-3 sm:p-4 shadow-[0_8px_24px_-18px_rgba(87,37,56,0.3)] hover:shadow-[0_18px_36px_-20px_rgba(87,37,56,0.36)] transition-shadow ${toneBgClass(item.tone)}`}
                  >
                    <PromiseCardArt
                      motif={promiseMotifs[idx % promiseMotifs.length]}
                      hovered={isHovered}
                    />
                    {item.image && (
                      <div className="relative z-10 aspect-[4/3] w-full overflow-hidden rounded-[calc(var(--radius-card)-0.4rem)] bg-white/50 mb-4 shadow-xs">
                        <img
                          src={safeImageSrc(item.image)}
                          alt={item.title}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                        <motion.span
                          animate={{ rotate: isHovered ? 24 : 0, scale: isHovered ? 1.1 : 1 }}
                          transition={{ type: "spring", stiffness: 320, damping: 18 }}
                          className="absolute top-3 left-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/92 text-[var(--color-primary)] shadow-sm backdrop-blur-xs"
                        >
                          <BrandIcon name={item.icon} className="w-4 h-4" />
                        </motion.span>
                      </div>
                    )}
                    <div className="relative z-10 flex-1 flex flex-col px-2 pb-2.5 sm:px-2.5 sm:pb-3">
                      {!item.image && (
                        <motion.span
                          animate={{ rotate: isHovered ? 24 : 0, scale: isHovered ? 1.12 : 1 }}
                          transition={{ type: "spring", stiffness: 320, damping: 18 }}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/75 text-[var(--color-primary)] shadow-xs mb-4"
                        >
                          <BrandIcon name={item.icon} className="w-5 h-5" />
                        </motion.span>
                      )}
                      <h3 className="font-display text-xl sm:text-[1.35rem] font-bold text-[var(--color-primary)]">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-[var(--color-primary)]/82 leading-relaxed">
                        {item.description}
                      </p>
                      <div className="mt-auto pt-4">
                        <span
                          aria-hidden="true"
                          className={`block h-[2px] rounded-full bg-[var(--color-primary)]/45 transition-all duration-300 ${
                            isHovered ? "w-14" : "w-6"
                          }`}
                        />
                      </div>
                    </div>
                  </motion.div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* 04 / INTERACTIVE VALENTINE-STYLE REVIEWS & STATS */}
      <ReviewsSection site={site} products={allProducts} />
    </div>
  );
}
