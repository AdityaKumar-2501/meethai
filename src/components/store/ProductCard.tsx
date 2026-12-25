"use client";

import React from "react";
import Link from "next/link";
import { Heart, Star } from "lucide-react";
import { motion } from "framer-motion";
import type { Product } from "@/lib/schemas";
import { useStore } from "@/components/providers/StoreProvider";
import { cn, formatMoney, safeImageSrc } from "@/lib/utils";

export function ProductCard({ product }: { product: Product }) {
  const { site, wishlist, toggleWishlist, addToCart, openQuickView } = useStore();
  const isSaved = wishlist.includes(product.id);
  const defaultVariant = product.variants[0];

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col h-full rounded-[var(--radius-card)] bg-[var(--color-surface)] border border-[var(--color-border)] overflow-hidden shadow-[0_2px_14px_-10px_rgba(87,37,56,0.22)] hover:shadow-[0_14px_30px_-16px_rgba(87,37,56,0.3)] transition-shadow"
    >
      {/* Image frame */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--color-surface-muted)]">
        <Link href={`/products/${product.slug}`} className="block w-full h-full">
          <img
            src={safeImageSrc(product.images[0])}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
          />
        </Link>

        {product.badge && (
          <span className="absolute top-2 left-2 sm:top-3 sm:left-3 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-[var(--color-butter)] text-[var(--color-primary)] text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.09em] shadow-sm">
            {product.badge}
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={isSaved}
          className="absolute top-2 right-2 sm:top-3 sm:right-3 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[var(--color-surface)]/95 border border-[var(--color-border)]/70 flex items-center justify-center text-[var(--color-primary)] shadow-sm hover:scale-105 active:scale-95 transition-transform cursor-pointer"
        >
          <Heart
            className={cn(
              "w-3.5 h-3.5 sm:w-4 sm:h-4 transition-colors",
              isSaved && "fill-[var(--color-danger)] text-[var(--color-danger)]"
            )}
            strokeWidth={1.9}
          />
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-2.5 sm:p-4">
        <Link href={`/products/${product.slug}`} className="group/title">
          <h3 className="font-sans text-[0.95rem] sm:text-[1.08rem] font-bold tracking-[-0.01em] text-[var(--color-primary)] leading-snug group-hover/title:underline underline-offset-4 line-clamp-1">
            {product.name}
          </h3>
        </Link>
        <p className="mt-0.5 text-[11px] sm:text-[0.82rem] text-[var(--color-text-muted)] line-clamp-1">
          {product.shortDescription}
        </p>

        <div className="mt-2 sm:mt-3 mb-2.5 sm:mb-3.5 flex items-center justify-between">
          <span className="text-[0.9rem] sm:text-[0.98rem] font-bold text-[var(--color-primary)] tabular-nums">
            {formatMoney(defaultVariant?.price ?? 0, site.brand.currency)}
          </span>
          <span className="inline-flex items-center gap-0.5 sm:gap-1 text-[11px] sm:text-xs font-semibold text-[var(--color-primary)]">
            <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-[var(--color-primary)] text-[var(--color-primary)]" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        {/* Action buttons: stacked on mobile, side-by-side on desktop */}
        <div className="mt-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => addToCart(product.id, defaultVariant?.id, 1, true)}
            className="btn-primary flex-1 !py-2 sm:!py-2.5 !px-3 !text-[11px] sm:!text-[0.82rem] whitespace-nowrap min-h-[38px] sm:min-h-0"
          >
            Add to Cart
          </button>
          <button
            type="button"
            onClick={() => openQuickView(product)}
            className="btn-outline !py-1.5 sm:!py-2.5 !px-2.5 sm:!px-3 !text-[11px] sm:!text-[0.82rem] whitespace-nowrap min-h-[36px] sm:min-h-0"
          >
            Quick view ›
          </button>
        </div>
      </div>
    </motion.article>
  );
}
