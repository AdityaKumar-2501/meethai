"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Tag, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatMoney, safeImageSrc } from "@/lib/utils";

export default function BagPage() {
  const {
    site,
    cartItems,
    totals,
    coupon,
    hydrated,
    updateQuantity,
    removeFromCart,
    applyCoupon,
    removeCoupon,
  } = useStore();

  const [codeInput, setCodeInput] = useState("");
  const [couponMessage, setCouponMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [checking, setChecking] = useState(false);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponMessage(null);
    setChecking(true);
    const result = await applyCoupon(codeInput);
    setChecking(false);
    if (result.ok) {
      setCouponMessage({ type: "ok", text: `Coupon ${codeInput.trim().toUpperCase()} applied!` });
      setCodeInput("");
    } else {
      setCouponMessage({ type: "err", text: result.error ?? "Invalid coupon." });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-7 pb-14">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
        01 / THE GOODIES YOU PICKED
      </p>
      <h1 className="mt-1 font-display text-4xl sm:text-5xl font-bold text-[var(--color-primary)] mb-7">
        Your shopping bag
      </h1>

      {!hydrated ? (
        <div className="space-y-4 max-w-2xl">
          <div className="h-28 rounded-[var(--radius-card)] bg-[var(--color-surface-muted)] animate-pulse" />
          <div className="h-24 rounded-[var(--radius-card)] bg-[var(--color-surface-muted)] animate-pulse" />
        </div>
      ) : cartItems.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[var(--radius-banner)] border border-[var(--color-border)] bg-[var(--color-surface)] p-12 text-center max-w-xl"
        >
          <div className="mx-auto w-14 h-14 rounded-full bg-[var(--color-blush)] flex items-center justify-center text-[var(--color-primary)] mb-4">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <h2 className="font-display text-2xl font-bold text-[var(--color-primary)]">
            Your bag is empty
          </h2>
          <p className="mt-2 text-sm text-[var(--color-text-muted)]">
            Add something sweet, crunchy, or gift-ready to get started.
          </p>
          <Link href="/shop" className="btn-primary mt-6">
            Explore the shop
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left column: Items + Coupon */}
          <div className="lg:col-span-8 space-y-5">
            {totals.freeShippingRemaining > 0 ? (
              <div className="rounded-2xl bg-[var(--color-butter)]/70 px-5 py-3 text-xs sm:text-sm font-semibold text-[var(--color-primary)]">
                Add{" "}
                <span className="font-bold">
                  {formatMoney(totals.freeShippingRemaining, site.brand.currency)}
                </span>{" "}
                more for free shipping!
              </div>
            ) : (
              <div className="rounded-2xl bg-[var(--color-sage)] px-5 py-3 text-xs sm:text-sm font-semibold text-[var(--color-primary)]">
                You&apos;ve unlocked free shipping!
              </div>
            )}

            <div className="rounded-[var(--radius-card)] bg-[var(--color-surface)] border border-[var(--color-border)] divide-y divide-[var(--color-border)]">
              <AnimatePresence initial={false}>
                {cartItems.map((item) => (
                  <motion.div
                    key={item.key}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0, overflow: "hidden" }}
                    className="p-4 sm:p-5 flex flex-wrap sm:flex-nowrap items-center gap-3.5 sm:gap-4"
                  >
                    <Link href={`/products/${item.product.slug}`} className="shrink-0">
                      <img
                        src={safeImageSrc(item.product.images[0])}
                        alt={item.product.name}
                        className="w-20 h-20 sm:w-24 sm:h-20 rounded-2xl object-cover bg-[var(--color-surface-muted)]"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/products/${item.product.slug}`}
                        className="font-display text-lg sm:text-xl font-bold text-[var(--color-primary)] hover:underline truncate block"
                      >
                        {item.product.name}
                      </Link>
                      <p className="text-xs sm:text-sm text-[var(--color-text-muted)]">
                        {item.variantLabel}
                      </p>

                      <div className="mt-3 inline-flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.product.id, item.variantId, item.quantity - 1)
                          }
                          aria-label={`Decrease quantity of ${item.product.name}`}
                          className="w-8 h-8 rounded-full border border-[var(--color-border)] bg-[var(--color-background)] flex items-center justify-center text-[var(--color-primary)] hover:border-[var(--color-primary)] cursor-pointer transition-colors"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-sm font-bold tabular-nums min-w-[1.25rem] text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.product.id, item.variantId, item.quantity + 1)
                          }
                          aria-label={`Increase quantity of ${item.product.name}`}
                          className="w-8 h-8 rounded-full border border-[var(--color-border)] bg-[var(--color-background)] flex items-center justify-center text-[var(--color-primary)] hover:border-[var(--color-primary)] cursor-pointer transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-base sm:text-lg font-bold text-[var(--color-primary)] tabular-nums">
                        {formatMoney(item.lineTotal, site.brand.currency)}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.product.id, item.variantId)}
                        className="mt-2 text-xs font-bold text-[var(--color-text-muted)] hover:text-[var(--color-danger)] cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Coupon Box */}
            <div className="rounded-[var(--radius-card)] bg-[var(--color-surface)] border border-[var(--color-border)] p-5 sm:p-6">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--color-primary)]">
                Have a coupon?
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[var(--color-text-muted)]">
                Try <span className="font-bold text-[var(--color-primary)]">SWEET50</span> for ₹50 off your demo order.
              </p>

              {coupon ? (
                <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-[var(--color-sage)] px-4 py-2 text-sm font-bold text-[var(--color-primary)]">
                  <Tag className="w-4 h-4" />
                  {coupon.code} applied
                  <button
                    type="button"
                    onClick={removeCoupon}
                    aria-label="Remove coupon"
                    className="ml-1 hover:text-[var(--color-danger)] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
                  <input
                    type="text"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value)}
                    placeholder="SWEET50"
                    className="input-editorial flex-1 uppercase"
                  />
                  <button
                    type="submit"
                    disabled={checking}
                    className="btn-primary shrink-0"
                  >
                    {checking ? "Checking..." : "Apply"}
                  </button>
                </form>
              )}

              {couponMessage && (
                <p
                  className={`mt-2.5 text-xs font-semibold ${
                    couponMessage.type === "ok"
                      ? "text-[#355e2b]"
                      : "text-[var(--color-danger)]"
                  }`}
                >
                  {couponMessage.text}
                </p>
              )}
              {totals.couponError && !couponMessage && (
                <p className="mt-2.5 text-xs font-semibold text-[var(--color-danger)]">
                  {totals.couponError}
                </p>
              )}
            </div>

            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-primary)] hover:opacity-75"
            >
              <ArrowLeft className="w-4 h-4" />
              Continue shopping
            </Link>
          </div>

          {/* Right column: Order summary */}
          <aside className="lg:col-span-4 rounded-[var(--radius-card)] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 sticky top-28">
            <h2 className="font-display text-2xl font-bold text-[var(--color-primary)] mb-5">
              Order summary
            </h2>

            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-[var(--color-text-muted)]">Subtotal</dt>
                <dd className="font-bold text-[var(--color-primary)] tabular-nums">
                  {formatMoney(totals.subtotal, site.brand.currency)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[var(--color-text-muted)]">Delivery</dt>
                <dd className="font-bold text-[var(--color-primary)] tabular-nums">
                  {totals.deliveryFee === 0
                    ? "Free"
                    : formatMoney(totals.deliveryFee, site.brand.currency)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[var(--color-text-muted)]">Discount</dt>
                <dd className="font-bold text-[var(--color-primary)] tabular-nums">
                  {totals.discount > 0
                    ? `-${formatMoney(totals.discount, site.brand.currency)}`
                    : formatMoney(0, site.brand.currency)}
                </dd>
              </div>
              <div className="pt-3 border-t border-[var(--color-border)] flex items-center justify-between text-base">
                <dt className="font-semibold text-[var(--color-text-muted)]">Total</dt>
                <dd className="font-bold text-[var(--color-primary)] text-lg tabular-nums">
                  {formatMoney(totals.total, site.brand.currency)}
                </dd>
              </div>
            </dl>

            <Link
              href="/checkout"
              className="btn-primary w-full mt-6 !py-3.5"
            >
              Continue to checkout
              <ArrowRight className="w-4 h-4" />
            </Link>

            <p className="mt-3 text-xs text-[var(--color-text-muted)]">
              Secure checkout · UPI, cards or cash on delivery
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
