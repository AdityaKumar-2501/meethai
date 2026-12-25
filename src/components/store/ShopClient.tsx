"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { SlidersHorizontal, X } from "lucide-react";
import type { Category, Product, SiteConfig } from "@/lib/schemas";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { ProductCard } from "@/components/store/ProductCard";
import { formatMoney } from "@/lib/utils";

export function ShopClient({
  site,
  categories,
  products,
  initialCategory = "all",
}: {
  site: SiteConfig;
  categories: Category[];
  products: Product[];
  initialCategory?: string;
}) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [underPriceOnly, setUnderPriceOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc" | "rating">("featured");
  const [filterOpen, setFilterOpen] = useState(false);

  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);

  const tabCategories = useMemo(
    () => categories.filter((c) => c.showInShopTabs),
    [categories]
  );

  const filteredProducts = useMemo(() => {
    let list = products.filter((p) => {
      const catOk =
        selectedCategory === "all" ||
        p.category === selectedCategory ||
        p.tags.includes(selectedCategory);
      const minPrice = p.variants[0]?.price ?? 0;
      const priceOk = !underPriceOnly || minPrice <= site.shopPage.underPriceFilter;
      return catOk && priceOk;
    });

    if (sortBy === "price-asc") {
      list = [...list].sort(
        (a, b) => (a.variants[0]?.price ?? 0) - (b.variants[0]?.price ?? 0)
      );
    } else if (sortBy === "price-desc") {
      list = [...list].sort(
        (a, b) => (b.variants[0]?.price ?? 0) - (a.variants[0]?.price ?? 0)
      );
    } else if (sortBy === "rating") {
      list = [...list].sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [products, selectedCategory, underPriceOnly, sortBy, site.shopPage.underPriceFilter]);

  const underLabel = `Under ${formatMoney(site.shopPage.underPriceFilter, site.brand.currency)}`;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 pb-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-[var(--color-text-muted)] mb-5 flex items-center gap-2">
        <Link href="/" className="hover:text-[var(--color-primary)]">
          Home
        </Link>
        <span>/</span>
        <span className="font-semibold text-[var(--color-primary)]">Shop</span>
      </nav>

      {/* Collection Banner */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-[var(--radius-banner)] bg-[var(--color-peach)] p-7 sm:p-11 mb-7"
      >
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary)]">
          <BrandIcon name="sparkle" className="w-3 h-3" />
          {site.shopPage.eyebrow}
        </span>
        <h1 className="mt-2.5 font-display text-3xl sm:text-5xl font-bold text-[var(--color-primary)] leading-tight">
          {site.shopPage.title}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[var(--color-primary)]/80 max-w-xl">
          {site.shopPage.subtitle}
        </p>
      </motion.section>

      {/* Filter toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 sm:mb-7">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setUnderPriceOnly(false);
            }}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border cursor-pointer transition-colors whitespace-nowrap ${
              selectedCategory === "all" && !underPriceOnly
                ? "bg-[var(--color-primary)] text-[var(--color-primary-foreground)] border-[var(--color-primary)]"
                : "bg-[var(--color-surface)] text-[var(--color-primary)] border-[var(--color-border)] hover:border-[var(--color-primary)]"
            }`}
          >
            All
          </button>
          {tabCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border cursor-pointer transition-colors whitespace-nowrap ${
                selectedCategory === cat.slug
                  ? "bg-[var(--color-primary)] text-[var(--color-primary-foreground)] border-[var(--color-primary)]"
                  : "bg-[var(--color-surface)] text-[var(--color-primary)] border-[var(--color-border)] hover:border-[var(--color-primary)]"
              }`}
            >
              {cat.name}
            </button>
          ))}
          {underPriceOnly && (
            <button
              type="button"
              onClick={() => setUnderPriceOnly(false)}
              className="px-3.5 py-2 rounded-full text-xs font-bold bg-[var(--color-butter)] text-[var(--color-primary)] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              {underLabel} <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setFilterOpen(true)}
            className="btn-outline !py-2 !px-3.5 !text-xs sm:!text-sm"
          >
            Filters
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </button>
          <span className="text-xs sm:text-sm font-medium text-[var(--color-text-muted)] tabular-nums">
            {filteredProducts.length} {filteredProducts.length === 1 ? "product" : "products"}
          </span>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-[var(--radius-banner)] border border-[var(--color-border)] bg-[var(--color-surface)] py-16 px-6 text-center">
          <h2 className="font-display text-2xl font-bold text-[var(--color-primary)]">
            No matching treats
          </h2>
          <p className="mt-2 text-sm text-[var(--color-text-muted)]">
            Try clearing your filters to explore the full collection.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setUnderPriceOnly(false);
            }}
            className="btn-primary mt-5"
          >
            Show all products
          </button>
        </div>
      ) : (
        <motion.div
          layout
          className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product) => (
              <motion.div
                layout
                key={product.id}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.25 }}
                className="h-full"
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Filter Modal matching design */}
      <AnimatePresence>
        {filterOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Filter the shop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setFilterOpen(false)}
            className="fixed inset-0 z-50 bg-[#2e0c18]/45 backdrop-blur-[3px] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.24 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-[var(--radius-banner)] bg-[var(--color-background)] border border-[var(--color-border)] p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 mb-2">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[var(--color-primary)]">
                    Filter the shop
                  </h2>
                  <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                    Choose a collection or browse by price.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setFilterOpen(false)}
                  aria-label="Close filters"
                  className="w-9 h-9 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-primary)] cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-5 flex flex-col items-start gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("all");
                    setUnderPriceOnly(false);
                    setFilterOpen(false);
                  }}
                  className={`px-4 py-2 rounded-full text-sm font-semibold border cursor-pointer ${
                    selectedCategory === "all" && !underPriceOnly
                      ? "bg-[var(--color-primary)] text-[var(--color-primary-foreground)] border-[var(--color-primary)]"
                      : "bg-[var(--color-surface)] text-[var(--color-primary)] border-[var(--color-border)]"
                  }`}
                >
                  All
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat.slug);
                      setFilterOpen(false);
                    }}
                    className={`px-4 py-2 rounded-full text-sm font-semibold border cursor-pointer ${
                      selectedCategory === cat.slug
                        ? "bg-[var(--color-primary)] text-[var(--color-primary-foreground)] border-[var(--color-primary)]"
                        : "bg-[var(--color-surface)] text-[var(--color-primary)] border-[var(--color-border)]"
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setUnderPriceOnly((v) => !v);
                    setFilterOpen(false);
                  }}
                  className={`px-4 py-2 rounded-full text-sm font-bold cursor-pointer border ${
                    underPriceOnly
                      ? "bg-[var(--color-primary)] text-[var(--color-primary-foreground)] border-[var(--color-primary)]"
                      : "bg-[var(--color-butter)] text-[var(--color-primary)] border-transparent"
                  }`}
                >
                  {underLabel}
                </button>
              </div>

              <div className="mt-6 pt-4 border-t border-[var(--color-border)]">
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)] mb-2">
                  Sort by
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="input-editorial"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to high</option>
                  <option value="price-desc">Price: High to low</option>
                  <option value="rating">Highest rated</option>
                </select>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
