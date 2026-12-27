"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Heart, MessageCircle, Star, ZoomIn } from "lucide-react";
import type { Product, SiteConfig } from "@/lib/schemas";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { useStore } from "@/components/providers/StoreProvider";
import { buildProductWhatsAppQueryUrl } from "@/lib/whatsapp";
import { cn, formatMoney, safeImageSrc } from "@/lib/utils";
import { ProductCard } from "@/components/store/ProductCard";
import { RibbonCurtain } from "@/components/motion/RibbonCurtain";

export function ProductDetailClient({
  site,
  product,
  related,
}: {
  site: SiteConfig;
  product: Product;
  related: Product[];
}) {
  const { addToCart, wishlist, toggleWishlist, openZoom } = useStore();
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id ?? ""
  );

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];
  const isSaved = wishlist.includes(product.id);
  const activeImage = safeImageSrc(product.images[activeImageIdx] ?? product.images[0]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 pb-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-[var(--color-text-muted)] mb-6 flex items-center gap-2">
        <Link href="/" className="hover:text-[var(--color-primary)]">
          Home
        </Link>
        <span>/</span>
        <Link href="/shop" className="font-semibold text-[var(--color-primary)] hover:underline">
          Back to shop
        </Link>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Gallery */}
        <div className="lg:col-span-7">
          <RibbonCurtain
            tintColor="var(--color-blush)"
            className="aspect-[4/3] w-full rounded-[var(--radius-banner)] bg-[var(--color-surface-muted)] border border-[var(--color-border)] group"
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={activeImage}
                src={activeImage}
                alt={product.name}
                initial={{ opacity: 0.4, scale: 1.02 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.4 }}
                transition={{ duration: 0.3 }}
                onClick={() => openZoom(activeImage, product.name)}
                className="w-full h-full object-cover cursor-zoom-in"
              />
            </AnimatePresence>

            <button
              type="button"
              onClick={() => openZoom(activeImage, product.name)}
              className="absolute top-4 left-4 z-30 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--color-surface)]/95 border border-[var(--color-border)] text-xs font-bold text-[var(--color-primary)] shadow-sm hover:scale-105 transition-transform cursor-pointer"
            >
              Zoom +
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </RibbonCurtain>

          {product.images.length > 1 && (
            <div className="mt-4 flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
              {product.images.map((src, idx) => (
                <button
                  key={`${src}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  aria-label={`View photo ${idx + 1} of ${product.name}`}
                  className={cn(
                    "relative w-20 h-16 sm:w-24 sm:h-20 rounded-2xl overflow-hidden border-2 shrink-0 cursor-pointer transition-all",
                    idx === activeImageIdx
                      ? "border-[var(--color-primary)] shadow-sm"
                      : "border-transparent opacity-70 hover:opacity-100"
                  )}
                >
                  <img
                    src={safeImageSrc(src)}
                    alt={`${product.name} view ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5"
        >
          {product.eyebrow && (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
              <BrandIcon name="sparkle" className="w-3 h-3 text-[var(--color-primary)]" />
              {product.eyebrow}
            </span>
          )}

          <h1 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-[var(--color-primary)] leading-[1.06]">
            {product.name}
          </h1>

          <div className="mt-3 flex items-center gap-2 text-sm font-semibold text-[var(--color-primary)]">
            <Star className="w-4 h-4 fill-[var(--color-primary)]" />
            <span>{product.rating.toFixed(1)}</span>
            <span className="text-[var(--color-text-muted)]">· {product.reviewLabel}</span>
          </div>

          <p className="mt-5 text-3xl font-bold text-[var(--color-primary)] tabular-nums">
            {formatMoney(activeVariant?.price ?? 0, site.brand.currency)}
          </p>

          <p className="mt-4 text-sm sm:text-base text-[var(--color-text-muted)] leading-relaxed">
            {product.description}
          </p>

          {/* Variant selector */}
          <div className="mt-6">
            <p className="text-sm font-bold text-[var(--color-primary)] mb-2.5">
              Choose weight
            </p>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((v) => {
                const selected = v.id === activeVariant?.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariantId(v.id)}
                    aria-pressed={selected}
                    className={cn(
                      "px-4 py-2 rounded-full text-sm font-semibold border cursor-pointer transition-all",
                      selected
                        ? "bg-[var(--color-butter)] border-[var(--color-primary)]/15 text-[var(--color-primary)] shadow-xs"
                        : "bg-[var(--color-surface)] border-[var(--color-border)] text-[var(--color-primary)] hover:border-[var(--color-primary)]"
                    )}
                  >
                    {v.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* CTA row */}
          <div className="mt-7 flex items-center gap-3">
            <button
              type="button"
              onClick={() =>
                addToCart(product.id, activeVariant?.id, 1, true)
              }
              className="btn-primary flex-1 !py-3.5 !text-[0.95rem]"
            >
              Add to Cart
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={isSaved ? "Remove from wishlist" : "Save to wishlist"}
              aria-pressed={isSaved}
              className="w-12 h-12 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-primary)] hover:border-[var(--color-primary)] cursor-pointer transition-colors shrink-0"
            >
              <Heart
                className={cn(
                  "w-5 h-5",
                  isSaved && "fill-[var(--color-danger)] text-[var(--color-danger)]"
                )}
              />
            </button>
          </div>

          <p className="mt-4 inline-flex items-center gap-2 text-xs sm:text-sm text-[var(--color-text-muted)]">
            <BrandIcon name="flower" className="w-4 h-4 text-[var(--color-primary)]" />
            {product.shippingNote || `Packed fresh · Ships in ${site.shipping.estimatedDays}`}
          </p>

          <div className="mt-4">
            <a
              href={buildProductWhatsAppQueryUrl(
                product.name,
                activeVariant?.label,
                site
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#1f7a4d]/30 bg-[#eef8f2] hover:bg-[#1f7a4d] text-[#1f7a4d] hover:text-white px-4 py-2 text-xs sm:text-sm font-semibold min-h-[42px] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Ask on WhatsApp</span>
            </a>
          </div>

          {product.ingredients && (
            <div className="mt-6 pt-5 border-t border-[var(--color-border)]">
              <h2 className="text-sm font-bold text-[var(--color-primary)] mb-1.5">
                Ingredients &amp; allergens
              </h2>
              <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
                {product.ingredients}
              </p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <section className="mt-14 sm:mt-20">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--color-primary)] mb-5 sm:mb-6">
            You might also love
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {related.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Sticky mobile Add-to-Cart action bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--color-border)] bg-[var(--color-background)]/96 backdrop-blur-md px-4 pt-2.5 pb-[calc(0.65rem+env(safe-area-inset-bottom))] shadow-[0_-10px_28px_-14px_rgba(87,37,56,0.28)]">
        <div className="flex items-center gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-[var(--color-text-muted)] truncate">
              {activeVariant?.label}
            </p>
            <p className="text-lg font-bold text-[var(--color-primary)] leading-tight tabular-nums">
              {formatMoney(activeVariant?.price ?? 0, site.brand.currency)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => addToCart(product.id, activeVariant?.id, 1, true)}
            className="btn-primary flex-1 !py-3 min-h-[46px]"
          >
            Add to Cart
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
