"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Loader2,
  Lock,
  MessageCircle,
  ShoppingBag,
  UserCheck,
  X,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatMoney } from "@/lib/utils";
import type { Order } from "@/lib/schemas";
import type { OrderConfirmationPayload } from "@/lib/notifications";

export default function CheckoutPage() {
  const router = useRouter();
  const {
    site,
    cartItems,
    cartCount,
    totals,
    coupon,
    hydrated,
    user,
    authLoading,
    setUser,
    logoutCustomer,
    clearCart,
  } = useStore();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("24 Rose Lane, Bandra West");
  const [city, setCity] = useState("Mumbai, Maharashtra");
  const [pincode, setPincode] = useState("400050");
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card" | "cod">("upi");
  const [paymentDetail, setPaymentDetail] = useState("aditi@upi");

  const [submitting, setSubmitting] = useState(false);
  const [switchingAccount, setSwitchingAccount] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [confirmation, setConfirmation] = useState<OrderConfirmationPayload | null>(null);
  const [copiedReceipt, setCopiedReceipt] = useState(false);

  const prefilledUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!user) {
      prefilledUserIdRef.current = null;
      return;
    }
    if (prefilledUserIdRef.current !== user.id) {
      setName(user.name);
      setPhone(user.phone);
      prefilledUserIdRef.current = user.id;
    }
  }, [user]);

  const handleSwitchAccount = async () => {
    setSwitchingAccount(true);
    try {
      await logoutCustomer();
      router.push("/login?next=/checkout");
    } finally {
      setSwitchingAccount(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;
    if (!user) {
      router.push("/login?next=/checkout");
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: { name, phone, address, city, pincode },
          paymentMethod,
          paymentDetail: paymentMethod === "cod" ? undefined : paymentDetail,
          couponCode: coupon?.code,
          items: cartItems.map((i) => ({
            productId: i.product.id,
            variantId: i.variantId,
            quantity: i.quantity,
          })),
        }),
      });
      if (res.status === 401) {
        setUser(null);
        setError("Your session expired. Sign in again to place your order.");
        router.push("/login?next=/checkout");
        return;
      }
      const data = (await res.json()) as {
        order?: Order;
        confirmation?: OrderConfirmationPayload;
        error?: string;
      };
      if (!res.ok || !data.order) {
        setError(data.error ?? "Could not place your order. Check your details and try again.");
        return;
      }
      setCompletedOrder(data.order);
      setConfirmation(data.confirmation ?? null);
      clearCart();
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const renderOrderSummary = (mode: "loading" | "gated" | "ready") => (
    <aside className="lg:col-span-4 rounded-[var(--radius-card)] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 sticky top-28">
      <h2 className="font-display text-2xl font-bold text-[var(--color-primary)] mb-5">
        Order summary
      </h2>

      <dl className="space-y-3 text-sm">
        <div className="flex justify-between">
          <dt className="text-[var(--color-text-muted)]">Subtotal</dt>
          <dd className="font-bold tabular-nums">
            {formatMoney(totals.subtotal, site.brand.currency)}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[var(--color-text-muted)]">Delivery</dt>
          <dd className="font-bold tabular-nums">
            {totals.deliveryFee === 0
              ? "Free"
              : formatMoney(totals.deliveryFee, site.brand.currency)}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[var(--color-text-muted)]">Discount</dt>
          <dd className="font-bold tabular-nums">
            {totals.discount > 0
              ? `-${formatMoney(totals.discount, site.brand.currency)}`
              : formatMoney(0, site.brand.currency)}
          </dd>
        </div>
        <div className="pt-3 border-t border-[var(--color-border)] flex justify-between text-base">
          <dt className="font-semibold text-[var(--color-text-muted)]">Total</dt>
          <dd className="font-bold text-lg tabular-nums">
            {formatMoney(totals.total, site.brand.currency)}
          </dd>
        </div>
      </dl>

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl bg-[#fff2f3] border border-[var(--color-danger)]/35 px-3.5 py-2.5 text-xs font-semibold text-[#8c2432]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[var(--color-danger)]" />
          <span>{error}</span>
        </div>
      )}

      {mode === "loading" ? (
        <button
          type="button"
          disabled
          className="btn-primary w-full mt-6 min-h-[46px]"
        >
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Checking account...</span>
        </button>
      ) : mode === "gated" ? (
        <Link
          href="/login?next=/checkout"
          className="btn-primary w-full mt-6 min-h-[46px]"
        >
          <Lock className="w-4 h-4" />
          <span>Sign in to place order</span>
        </Link>
      ) : (
        <button
          type="submit"
          disabled={submitting || cartItems.length === 0}
          className="btn-primary w-full mt-6 min-h-[46px]"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>{submitting ? "Placing order..." : "Place demo order"}</span>
        </button>
      )}

      <p className="mt-3 text-xs text-[var(--color-text-muted)] leading-relaxed">
        {site.checkout.demoNotice}
      </p>
    </aside>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-7 pb-14">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
        02 / Final step
      </p>
      <h1 className="mt-1 font-display text-4xl sm:text-5xl font-bold text-[var(--color-primary)] mb-7">
        Checkout
      </h1>

      {!hydrated ? (
        <div className="space-y-4 max-w-2xl" aria-busy="true" aria-label="Loading checkout">
          <div className="h-44 rounded-[var(--radius-card)] bg-[var(--color-surface-muted)] animate-pulse" />
          <div className="h-36 rounded-[var(--radius-card)] bg-[var(--color-surface-muted)] animate-pulse" />
        </div>
      ) : cartItems.length === 0 && !completedOrder ? (
        <div className="rounded-[var(--radius-banner)] border border-[var(--color-border)] bg-[var(--color-surface)] p-10 max-w-lg">
          <h2 className="font-display text-2xl font-bold text-[var(--color-primary)]">
            Your bag is empty
          </h2>
          <p className="mt-2 text-sm text-[var(--color-text-muted)]">
            Add items to your bag before checking out.
          </p>
          <Link href="/shop" className="btn-primary mt-5 min-h-[44px]">
            Back to shop
          </Link>
        </div>
      ) : authLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <div
            className="lg:col-span-8 space-y-4"
            aria-busy="true"
            aria-label="Checking sign-in status"
          >
            <div className="h-56 rounded-[var(--radius-banner)] bg-[var(--color-surface-muted)] animate-pulse" />
          </div>
          {renderOrderSummary("loading")}
        </div>
      ) : !user ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="relative overflow-hidden rounded-[var(--radius-banner)] bg-[var(--color-surface)] border border-[var(--color-border)] p-7 sm:p-10 shadow-[0_18px_45px_-30px_rgba(87,37,56,0.35)]"
            >
              {/* Subtle warm editorial corner tint */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-16 -right-16 w-56 h-56 rounded-full bg-[var(--color-peach)]/35 blur-2xl"
              />
              <div className="relative">
                <span className="inline-flex items-center gap-2 rounded-full bg-[var(--color-butter)]/75 border border-[var(--color-primary)]/10 px-3.5 py-1.5 text-xs font-bold text-[var(--color-primary)]">
                  <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {cartCount} {cartCount === 1 ? "item" : "items"} saved in your bag
                  </span>
                </span>

                <h2 className="mt-5 font-display text-3xl sm:text-4xl font-bold text-[var(--color-primary)] leading-tight">
                  Sign in to place your order
                </h2>
                <p className="mt-2.5 text-sm sm:text-base text-[var(--color-text-muted)] max-w-xl leading-relaxed">
                  Use an account so we can save your order history and keep delivery updates in
                  one place. Your bag stays saved while you sign in.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    href="/login?next=/checkout"
                    className="btn-primary min-h-[46px] !px-6"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/signup?next=/checkout"
                    className="btn-outline min-h-[46px] !px-6"
                  >
                    Create account
                  </Link>
                </div>

                <div className="mt-6 pt-5 border-t border-[var(--color-border)]/70 flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
                  <Lock className="w-3.5 h-3.5 shrink-0 text-[var(--color-primary)]" />
                  <span>
                    No account yet? Creating one takes under a minute and brings you straight
                    back here.
                  </span>
                </div>
              </div>
            </motion.section>

            <Link
              href="/bag"
              className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-[var(--color-primary)] hover:opacity-75"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to shopping bag
            </Link>
          </div>

          {renderOrderSummary("gated")}
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start"
        >
          <div className="lg:col-span-8 space-y-6">
            {/* Signed-in customer chip */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] bg-[var(--color-sage)]/70 border border-[var(--color-primary)]/12 px-4 py-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <UserCheck className="w-4 h-4 shrink-0 text-[var(--color-primary)]" />
                <p className="text-xs sm:text-sm font-medium text-[var(--color-primary)] truncate">
                  Ordering as <span className="font-bold">{user.email}</span>
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0 text-xs font-semibold">
                <Link
                  href="/account"
                  className="text-[var(--color-primary)] underline underline-offset-4 hover:opacity-75 min-h-[44px] inline-flex items-center"
                >
                  Account
                </Link>
                <button
                  type="button"
                  disabled={switchingAccount}
                  onClick={handleSwitchAccount}
                  className="text-[var(--color-primary)] underline underline-offset-4 hover:opacity-75 cursor-pointer min-h-[44px] inline-flex items-center"
                >
                  {switchingAccount ? "Switching..." : "Switch account"}
                </button>
              </div>
            </div>

            {/* Step 1: Delivery Details */}
            <section className="rounded-[var(--radius-card)] bg-[var(--color-surface)] border border-[var(--color-border)] p-6">
              <h2 className="font-display text-2xl font-bold text-[var(--color-primary)]">
                1. Delivery details
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[var(--color-text-muted)] mb-5">
                Your name and mobile number are filled in from your account.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="fullName" className="block text-xs font-bold text-[var(--color-primary)] mb-1.5">
                    Full name
                  </label>
                  <input
                    id="fullName"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="input-editorial min-h-[44px]"
                  />
                </div>
                <div>
                  <label htmlFor="phone" className="block text-xs font-bold text-[var(--color-primary)] mb-1.5">
                    Mobile number
                  </label>
                  <input
                    id="phone"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="input-editorial min-h-[44px]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="address" className="block text-xs font-bold text-[var(--color-primary)] mb-1.5">
                    Street address
                  </label>
                  <input
                    id="address"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="input-editorial min-h-[44px]"
                  />
                </div>
                <div>
                  <label htmlFor="city" className="block text-xs font-bold text-[var(--color-primary)] mb-1.5">
                    City
                  </label>
                  <input
                    id="city"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="input-editorial min-h-[44px]"
                  />
                </div>
                <div>
                  <label htmlFor="pincode" className="block text-xs font-bold text-[var(--color-primary)] mb-1.5">
                    PIN code
                  </label>
                  <input
                    id="pincode"
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    className="input-editorial min-h-[44px]"
                  />
                </div>
              </div>
            </section>

            {/* Step 2: Payment Method */}
            <section className="rounded-[var(--radius-card)] bg-[var(--color-surface)] border border-[var(--color-border)] p-6">
              <h2 className="font-display text-2xl font-bold text-[var(--color-primary)] mb-4">
                2. Payment method
              </h2>

              <div className="space-y-3">
                {site.checkout.paymentMethods.map((method) => {
                  const selected = paymentMethod === method.id;
                  return (
                    <div key={method.id} className="space-y-2.5">
                      <label
                        className={`flex items-start gap-3 rounded-2xl p-4 border cursor-pointer transition-colors ${
                          selected
                            ? "bg-[var(--color-sage)] border-[var(--color-primary)]/15"
                            : "bg-[var(--color-background)]/60 border-[var(--color-border)] hover:border-[var(--color-primary)]/40"
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={method.id}
                          checked={selected}
                          onChange={() => {
                            setPaymentMethod(method.id);
                            setPaymentDetail(method.inputPlaceholder ?? "");
                          }}
                          className="mt-1 accent-[var(--color-primary)]"
                        />
                        <div>
                          <span className="block text-sm font-bold text-[var(--color-primary)]">
                            {method.label}
                          </span>
                          <span className="block text-xs text-[var(--color-text-muted)]">
                            {method.description}
                          </span>
                        </div>
                      </label>

                      {selected && method.inputLabel && (
                        <div className="pl-2">
                          <label
                            htmlFor="paymentDetail"
                            className="block text-xs font-bold text-[var(--color-primary)] mb-1.5"
                          >
                            {method.inputLabel}
                          </label>
                          <input
                            id="paymentDetail"
                            value={paymentDetail}
                            onChange={(e) => setPaymentDetail(e.target.value)}
                            placeholder={method.inputPlaceholder}
                            className="input-editorial min-h-[44px]"
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            <Link
              href="/bag"
              className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-[var(--color-primary)] hover:opacity-75"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to shopping bag
            </Link>
          </div>

          {renderOrderSummary("ready")}
        </form>
      )}

      {/* Order Confirmation Modal */}
      <AnimatePresence>
        {completedOrder && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Order confirmation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#2e0c18]/50 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-md rounded-[var(--radius-banner)] bg-[var(--color-sage)] border border-[var(--color-primary)]/10 p-7 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-7 h-7 text-[var(--color-primary)] shrink-0" />
                  <h2 className="font-display text-3xl font-bold text-[var(--color-primary)]">
                    Order placed
                  </h2>
                </div>
                <Link
                  href="/account"
                  aria-label="Close confirmation"
                  className="w-11 h-11 rounded-full bg-white/80 flex items-center justify-center text-[var(--color-primary)] shrink-0"
                >
                  <X className="w-4 h-4" />
                </Link>
              </div>
              <p className="mt-3 text-sm font-bold text-[var(--color-primary)]">
                Your order ({completedOrder.id}) is confirmed.
              </p>
              <p className="mt-1.5 text-sm text-[var(--color-primary)]/80">
                Total{" "}
                <span className="font-bold">
                  {formatMoney(completedOrder.total, site.brand.currency)}
                </span>{" "}
                for {completedOrder.items.reduce((sum, i) => sum + i.quantity, 0)}{" "}
                {completedOrder.items.reduce((sum, i) => sum + i.quantity, 0) === 1
                  ? "item"
                  : "items"}
                . Share your confirmation on WhatsApp or open the printable receipt anytime.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                {confirmation?.whatsappUrl && (
                  <a
                    href={confirmation.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1f7a4d] hover:bg-[#18633e] text-white font-semibold text-sm px-5 py-2.5 min-h-[44px] transition-colors w-full sm:w-auto"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Send on WhatsApp</span>
                  </a>
                )}
                {confirmation?.summaryText && (
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(confirmation.summaryText);
                        setCopiedReceipt(true);
                        window.setTimeout(() => setCopiedReceipt(false), 2500);
                      } catch {
                        // ignore clipboard errors
                      }
                    }}
                    className="btn-outline !bg-white/85 min-h-[44px]"
                  >
                    {copiedReceipt ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                    <span>{copiedReceipt ? "Copied" : "Copy receipt"}</span>
                  </button>
                )}
              </div>
              <div className="mt-3 pt-4 border-t border-[var(--color-primary)]/12 flex flex-wrap gap-2.5">
                <Link
                  href={`/orders/${completedOrder.id}`}
                  className="btn-primary min-h-[44px]"
                >
                  <FileText className="w-4 h-4" />
                  <span>View full receipt</span>
                </Link>
                <Link
                  href="/account#orders"
                  className="btn-outline !bg-white/80 min-h-[44px]"
                >
                  View my orders
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
