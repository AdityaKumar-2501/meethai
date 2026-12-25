"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Package, Search, Trash2, User, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatMoney, safeImageSrc } from "@/lib/utils";

const OVERLAY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function StoreOverlays() {
  const {
    site,
    products,
    wishlist,
    user,
    toggleWishlist,
    addToCart,
    quickViewProduct,
    closeQuickView,
    zoomImage,
    closeZoom,
    addedToastProduct,
    closeAddedToast,
    searchOpen,
    setSearchOpen,
    wishlistOpen,
    setWishlistOpen,
    mobileMenuOpen,
    setMobileMenuOpen,
  } = useStore();

  const [query, setQuery] = useState("");
  const [selectedVariantId, setSelectedVariantId] = useState<string>("");

  useEffect(() => {
    if (quickViewProduct) {
      setSelectedVariantId(quickViewProduct.variants[0]?.id ?? "");
    }
  }, [quickViewProduct]);

  // Close overlays on Escape key
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      closeQuickView();
      closeZoom();
      closeAddedToast();
      setSearchOpen(false);
      setWishlistOpen(false);
      setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeQuickView, closeZoom, closeAddedToast, setSearchOpen, setWishlistOpen, setMobileMenuOpen]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [products, query]);

  const wishlistedProducts = useMemo(
    () => products.filter((p) => wishlist.includes(p.id)),
    [products, wishlist]
  );

  const activeVariant = quickViewProduct
    ? quickViewProduct.variants.find((v) => v.id === selectedVariantId) ??
      quickViewProduct.variants[0]
    : null;

  return (
    <>
      {/* 1. Quick View Modal */}
      <AnimatePresence>
        {quickViewProduct && activeVariant && (
          <ModalBackdrop onClose={closeQuickView} ariaLabel={`Quick view ${quickViewProduct.name}`}>
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.28, ease: OVERLAY_EASE }}
              className="relative w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-[var(--radius-banner)] bg-[var(--color-background)] border border-[var(--color-border)] p-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-4 mb-4">
                <h2 className="font-display text-2xl font-bold text-[var(--color-primary)]">
                  {quickViewProduct.name}
                </h2>
                <CloseCircle onClick={closeQuickView} label="Close quick view" />
              </div>

              <div className="aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-card)] bg-[var(--color-surface-muted)] mb-4">
                <img
                  src={safeImageSrc(quickViewProduct.images[0])}
                  alt={quickViewProduct.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
                {quickViewProduct.shortDescription}. {quickViewProduct.description}
              </p>

              <p className="mt-3 text-base font-bold text-[var(--color-primary)]">
                {formatMoney(activeVariant.price, site.brand.currency)}{" "}
                <span className="text-sm font-medium text-[var(--color-text-muted)]">
                  · {activeVariant.label}
                </span>
              </p>

              {quickViewProduct.variants.length > 1 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {quickViewProduct.variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                        v.id === activeVariant.id
                          ? "bg-[var(--color-butter)] border-[var(--color-primary)]/20 text-[var(--color-primary)]"
                          : "bg-[var(--color-surface)] border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-primary)]"
                      }`}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-5 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    addToCart(quickViewProduct.id, activeVariant.id, 1, true);
                    closeQuickView();
                  }}
                  className="btn-primary flex-1"
                >
                  Add to Cart
                </button>
                <Link
                  href={`/products/${quickViewProduct.slug}`}
                  onClick={closeQuickView}
                  className="btn-outline"
                >
                  See details
                </Link>
              </div>
            </motion.div>
          </ModalBackdrop>
        )}
      </AnimatePresence>

      {/* 2. Photo Zoom Lightbox */}
      <AnimatePresence>
        {zoomImage && (
          <ModalBackdrop onClose={closeZoom} ariaLabel="Zoomed product photo">
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.28, ease: OVERLAY_EASE }}
              className="relative w-full max-w-2xl rounded-[var(--radius-banner)] bg-[var(--color-background)] border border-[var(--color-border)] p-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-4 mb-4">
                <h2 className="font-display text-2xl font-bold text-[var(--color-primary)]">
                  A closer look
                </h2>
                <CloseCircle onClick={closeZoom} label="Close photo zoom" />
              </div>
              <div className="overflow-hidden rounded-[var(--radius-card)] bg-[var(--color-surface-muted)]">
                <img
                  src={safeImageSrc(zoomImage.src)}
                  alt={zoomImage.alt}
                  className="w-full max-h-[72vh] object-contain mx-auto"
                />
              </div>
            </motion.div>
          </ModalBackdrop>
        )}
      </AnimatePresence>

      {/* 3. Added to Bag Toast */}
      <AnimatePresence>
        {addedToastProduct && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.28, ease: OVERLAY_EASE }}
            className="fixed bottom-20 md:bottom-5 left-4 right-4 md:left-auto md:right-5 z-50 md:w-[340px] rounded-[var(--radius-card)] bg-[var(--color-sage)] border border-[var(--color-primary)]/12 p-4 sm:p-5 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-bold text-[var(--color-primary)]">
                  Added to your bag!
                </h3>
                <p className="mt-0.5 text-sm text-[var(--color-primary)]/80">
                  {addedToastProduct.name} is waiting for you.
                </p>
              </div>
              <CloseCircle onClick={closeAddedToast} label="Dismiss notification" small />
            </div>
            <div className="mt-4 flex items-center gap-2">
              <Link
                href="/bag"
                onClick={closeAddedToast}
                className="btn-primary !py-2 !px-4 !text-xs"
              >
                View bag
              </Link>
              <button
                type="button"
                onClick={closeAddedToast}
                className="btn-outline !py-2 !px-4 !text-xs"
              >
                Keep shopping
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. Search Modal */}
      <AnimatePresence>
        {searchOpen && (
          <ModalBackdrop onClose={() => setSearchOpen(false)} ariaLabel="Search the shop">
            <motion.div
              initial={{ opacity: 0, y: -16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              transition={{ duration: 0.24, ease: OVERLAY_EASE }}
              className="relative w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-[var(--radius-banner)] bg-[var(--color-background)] border border-[var(--color-border)] p-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-4 mb-3">
                <h2 className="font-display text-2xl font-bold text-[var(--color-primary)]">
                  Find a treat
                </h2>
                <CloseCircle onClick={() => setSearchOpen(false)} label="Close search" />
              </div>

              <div className="relative mb-4">
                <Search className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search mithai, namkeen, hampers..."
                  className="input-editorial !pl-10"
                />
              </div>

              <p className="text-xs font-semibold text-[var(--color-text-muted)] mb-2.5">
                {query.trim() ? "Matching treats" : "Popular searches"}
              </p>

              {searchResults.length === 0 ? (
                <p className="py-6 text-center text-sm text-[var(--color-text-muted)]">
                  No matches for &ldquo;{query}&rdquo;.
                </p>
              ) : (
                <div className="flex flex-col gap-2 max-h-72 overflow-y-auto pr-1">
                  {searchResults.map((p) => (
                    <Link
                      key={p.id}
                      href={`/products/${p.slug}`}
                      onClick={() => {
                        setSearchOpen(false);
                        setQuery("");
                      }}
                      className="flex items-center gap-3 p-2 rounded-2xl bg-[var(--color-blush)]/45 hover:bg-[var(--color-blush)]/85 transition-colors"
                    >
                      <img
                        src={safeImageSrc(p.images[0])}
                        alt={p.name}
                        className="w-11 h-11 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-[var(--color-primary)] truncate">
                          {p.name}
                        </p>
                        <p className="text-xs text-[var(--color-text-muted)] truncate">
                          {formatMoney(p.variants[0]?.price ?? 0, site.brand.currency)} · {p.shortDescription}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </motion.div>
          </ModalBackdrop>
        )}
      </AnimatePresence>

      {/* 5. Wishlist Modal */}
      <AnimatePresence>
        {wishlistOpen && (
          <ModalBackdrop onClose={() => setWishlistOpen(false)} ariaLabel="Your wishlist">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.24, ease: OVERLAY_EASE }}
              className="relative w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-[var(--radius-banner)] bg-[var(--color-background)] border border-[var(--color-border)] p-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-4 mb-2">
                <h2 className="font-display text-2xl font-bold text-[var(--color-primary)]">
                  Your wishlist
                </h2>
                <CloseCircle onClick={() => setWishlistOpen(false)} label="Close wishlist" />
              </div>

              {wishlistedProducts.length === 0 ? (
                <div className="py-6">
                  <p className="text-sm text-[var(--color-text-muted)] mb-3">
                    Save your favourites using the heart on any product card.
                  </p>
                  <p className="text-sm font-bold text-[var(--color-primary)] flex items-center gap-2">
                    <Heart className="w-4 h-4" /> No treats saved yet.
                  </p>
                </div>
              ) : (
                <div className="mt-4 space-y-3 max-h-80 overflow-y-auto pr-1">
                  {wishlistedProducts.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center gap-3 p-2.5 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)]"
                    >
                      <Link
                        href={`/products/${p.slug}`}
                        onClick={() => setWishlistOpen(false)}
                        className="shrink-0"
                      >
                        <img
                          src={safeImageSrc(p.images[0])}
                          alt={p.name}
                          className="w-14 h-14 rounded-xl object-cover"
                        />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/products/${p.slug}`}
                          onClick={() => setWishlistOpen(false)}
                          className="font-display text-base font-bold text-[var(--color-primary)] truncate block"
                        >
                          {p.name}
                        </Link>
                        <p className="text-xs font-semibold text-[var(--color-text-muted)]">
                          {formatMoney(p.variants[0]?.price ?? 0, site.brand.currency)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          addToCart(p.id, p.variants[0]?.id, 1, true);
                          setWishlistOpen(false);
                        }}
                        className="btn-primary !py-1.5 !px-3 !text-xs"
                      >
                        Add
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(p.id)}
                        aria-label={`Remove ${p.name}`}
                        className="p-2 text-[var(--color-text-muted)] hover:text-[var(--color-danger)] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </ModalBackdrop>
        )}
      </AnimatePresence>

      {/* 6. Mobile Navigation Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <ModalBackdrop onClose={() => setMobileMenuOpen(false)} ariaLabel="Explore the shop">
            <motion.div
              initial={{ opacity: 0, x: -32 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.25, ease: OVERLAY_EASE }}
              className="relative w-full max-w-xs mr-auto ml-0 sm:ml-6 rounded-[var(--radius-banner)] bg-[var(--color-background)] border border-[var(--color-border)] p-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-4 mb-5">
                <h2 className="font-display text-2xl font-bold text-[var(--color-primary)]">
                  Explore the shop
                </h2>
                <CloseCircle onClick={() => setMobileMenuOpen(false)} label="Close menu" />
              </div>

              <div className="flex flex-col gap-2">
                {site.navigation.map((item) => (
                  <Link
                    key={`mobile-${item.href}-${item.label}`}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="btn-outline !justify-start !w-fit !px-4 min-h-[44px]"
                  >
                    {item.label}
                  </Link>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setWishlistOpen(true);
                  }}
                  className="btn-outline !justify-start !w-fit !px-4 min-h-[44px]"
                >
                  Wishlist ({wishlist.length})
                </button>
                <Link
                  href="/bag"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-outline !justify-start !w-fit !px-4 min-h-[44px]"
                >
                  Bag
                </Link>

                <div className="mt-3 pt-3 border-t border-[var(--color-border)] flex flex-col gap-2">
                  <p className="px-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                    Account
                  </p>
                  {user ? (
                    <>
                      <Link
                        href="/account"
                        onClick={() => setMobileMenuOpen(false)}
                        className="btn-outline !justify-start !w-fit !px-4 min-h-[44px]"
                      >
                        <User className="w-4 h-4 shrink-0" />
                        <span>{user.name.split(/\s+/)[0] || "Account"}</span>
                      </Link>
                      <Link
                        href="/account#orders"
                        onClick={() => setMobileMenuOpen(false)}
                        className="btn-outline !justify-start !w-fit !px-4 min-h-[44px]"
                      >
                        <Package className="w-4 h-4 shrink-0" />
                        <span>Orders</span>
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/login"
                        onClick={() => setMobileMenuOpen(false)}
                        className="btn-primary !justify-start !w-fit !px-5 min-h-[44px]"
                      >
                        <User className="w-4 h-4 shrink-0" />
                        <span>Sign in</span>
                      </Link>
                      <Link
                        href="/signup"
                        onClick={() => setMobileMenuOpen(false)}
                        className="btn-outline !justify-start !w-fit !px-4 min-h-[44px]"
                      >
                        Create account
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          </ModalBackdrop>
        )}
      </AnimatePresence>
    </>
  );
}

function ModalBackdrop({
  children,
  onClose,
  ariaLabel,
}: {
  children: React.ReactNode;
  onClose: () => void;
  ariaLabel: string;
}) {
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#2e0c18]/45 backdrop-blur-[3px] flex items-center justify-center p-4"
    >
      {children}
    </motion.div>
  );
}

function CloseCircle({
  onClick,
  label,
  small = false,
}: {
  onClick: () => void;
  label: string;
  small?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-primary)] hover:bg-[var(--color-surface-muted)] cursor-pointer shrink-0 transition-colors ${
        small ? "w-8 h-8" : "w-9 h-9"
      }`}
    >
      <X className={small ? "w-3.5 h-3.5" : "w-4 h-4"} strokeWidth={2} />
    </button>
  );
}
