"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  AlertCircle,
  Box,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  LogOut,
  Mail,
  MessageCircle,
  Package,
  Pencil,
  Phone,
  RefreshCw,
  ShoppingBag,
  Truck,
  XCircle,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import type { Order, OrderStatus } from "@/lib/schemas";
import {
  buildOrderWhatsAppConfirmationUrl,
  buildOrderWhatsAppQueryUrl,
} from "@/lib/whatsapp";
import { cn, formatMoney, safeImageSrc } from "@/lib/utils";

const STATUS_META: Record<
  OrderStatus,
  { label: string; className: string; icon: React.ComponentType<{ className?: string }> }
> = {
  pending: {
    label: "Pending",
    className: "bg-[var(--color-butter)] text-[var(--color-primary)] border-[var(--color-primary)]/12",
    icon: Clock,
  },
  confirmed: {
    label: "Confirmed",
    className: "bg-[var(--color-sage)] text-[var(--color-primary)] border-[var(--color-primary)]/12",
    icon: CheckCircle2,
  },
  packed: {
    label: "Packed",
    className: "bg-[var(--color-peach)] text-[var(--color-primary)] border-[var(--color-primary)]/12",
    icon: Box,
  },
  shipped: {
    label: "Shipped",
    className: "bg-[var(--color-blush)] text-[var(--color-primary)] border-[var(--color-primary)]/12",
    icon: Truck,
  },
  delivered: {
    label: "Delivered",
    className: "bg-[var(--color-primary)] text-[var(--color-primary-foreground)] border-[var(--color-primary)]",
    icon: CheckCircle2,
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-[#fff2f3] text-[#8c2432] border-[var(--color-danger)]/35",
    icon: XCircle,
  },
};

function formatOrderDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatPaymentMethod(method: Order["paymentMethod"]): string {
  switch (method) {
    case "upi":
      return "UPI";
    case "card":
      return "Card";
    case "cod":
      return "Cash on delivery";
  }
}

export function AccountClient() {
  const router = useRouter();
  const { site, user, authLoading, setUser, refreshUser, logoutCustomer } = useStore();

  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  // Personal details editor state (NO address section for user account)
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState("");
  const [profileEmail, setProfileEmail] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSaved, setProfileSaved] = useState(false);

  const openProfileEditor = () => {
    if (!user) return;
    setProfileName(user.name);
    setProfileEmail(user.email);
    setProfilePhone(user.phone);
    setProfileError(null);
    setProfileSaved(false);
    setEditingProfile(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    setProfileSaved(false);
    setSavingProfile(true);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: profileName,
          email: profileEmail,
          phone: profilePhone,
        }),
      });
      if (res.status === 401) {
        await refreshUser();
        setEditingProfile(false);
        return;
      }
      const data = (await res.json()) as {
        user?: { id: string; name: string; email: string; phone: string; createdAt: string };
        error?: string;
      };
      if (!res.ok || !data.user) {
        setProfileError(
          data.error ?? "Could not save your details. Check your inputs and try again."
        );
        return;
      }
      setUser(data.user);
      setEditingProfile(false);
      setProfileSaved(true);
      window.setTimeout(() => setProfileSaved(false), 4000);
    } catch {
      setProfileError("Could not reach the server. Check your connection and try again.");
    } finally {
      setSavingProfile(false);
    }
  };

  const loadOrders = useCallback(async () => {
    setOrdersLoading(true);
    setOrdersError(null);
    try {
      const res = await fetch("/api/account/orders", { cache: "no-store" });
      if (res.status === 401) {
        await refreshUser();
        setOrders([]);
        return;
      }
      if (!res.ok) {
        setOrdersError("Could not load your orders. Wait a moment and try again.");
        return;
      }
      const data = (await res.json()) as { orders?: Order[] };
      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch {
      setOrdersError("Could not reach the server. Check your connection and try again.");
    } finally {
      setOrdersLoading(false);
    }
  }, [refreshUser]);

  useEffect(() => {
    if (!authLoading && user) {
      void loadOrders();
    }
  }, [authLoading, user, loadOrders]);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await logoutCustomer();
      setOrders([]);
      router.push("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pt-8 pb-16">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
        Your account
      </p>
      <h1 className="mt-1 font-display text-4xl sm:text-5xl font-bold text-[var(--color-primary)] mb-7">
        Account &amp; orders
      </h1>

      {authLoading ? (
        <div className="space-y-6" aria-busy="true" aria-label="Loading account">
          <div className="h-36 rounded-[var(--radius-banner)] bg-[var(--color-surface-muted)] animate-pulse" />
          <div className="h-44 rounded-[var(--radius-card)] bg-[var(--color-surface-muted)] animate-pulse" />
          <div className="h-44 rounded-[var(--radius-card)] bg-[var(--color-surface-muted)] animate-pulse" />
        </div>
      ) : !user ? (
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-[var(--radius-banner)] border border-[var(--color-border)] bg-[var(--color-surface)] p-8 sm:p-10 max-w-xl"
        >
          <div className="w-12 h-12 rounded-2xl bg-[var(--color-peach)]/70 flex items-center justify-center text-[var(--color-primary)] mb-5">
            <Package className="w-6 h-6" strokeWidth={1.8} />
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--color-primary)]">
            Sign in to view your account
          </h2>
          <p className="mt-2 text-sm text-[var(--color-text-muted)] leading-relaxed">
            Access your saved profile details and track every box you order from{" "}
            {site.brand.name}.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/login?next=/account" className="btn-primary min-h-[44px]">
              Sign in
            </Link>
            <Link href="/signup?next=/account" className="btn-outline min-h-[44px]">
              Create account
            </Link>
          </div>
        </motion.section>
      ) : (
        <div className="space-y-8">
          {/* Profile header card */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Profile details"
            className="rounded-[var(--radius-banner)] bg-[var(--color-peach)]/35 border border-[var(--color-border)] p-6 sm:p-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="flex items-start sm:items-center gap-4 min-w-0">
                <div
                  aria-hidden="true"
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[var(--color-primary)] text-[var(--color-primary-foreground)] flex items-center justify-center font-display text-xl sm:text-2xl font-bold shrink-0"
                >
                  {getInitials(user.name)}
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--color-primary)] truncate">
                    {user.name}
                  </h2>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[var(--color-primary)]/85">
                    <span className="inline-flex items-center gap-1.5 break-all">
                      <Mail className="w-3.5 h-3.5 shrink-0" />
                      {user.email}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 shrink-0" />
                      {user.phone}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                    Member since {formatOrderDate(user.createdAt)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {!editingProfile && (
                  <button
                    type="button"
                    onClick={openProfileEditor}
                    className="btn-outline !bg-[var(--color-surface)] min-h-[44px]"
                  >
                    <Pencil className="w-4 h-4" />
                    <span>Edit details</span>
                  </button>
                )}
                <Link href="/shop" className="btn-primary min-h-[44px]">
                  <ShoppingBag className="w-4 h-4" />
                  <span>Shop sweets</span>
                </Link>
                <button
                  type="button"
                  disabled={signingOut}
                  onClick={handleSignOut}
                  className="btn-outline !bg-[var(--color-surface)] min-h-[44px]"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{signingOut ? "Signing out..." : "Sign out"}</span>
                </button>
              </div>
            </div>

            {profileSaved && !editingProfile && (
              <div
                role="status"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--color-sage)] border border-[var(--color-primary)]/12 px-4 py-2 text-xs font-bold text-[var(--color-primary)]"
              >
                <Check className="w-4 h-4 shrink-0" />
                <span>Personal details updated</span>
              </div>
            )}

            {editingProfile && (
              <form
                onSubmit={handleSaveProfile}
                className="mt-6 pt-6 border-t border-[var(--color-primary)]/12 space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-xl font-bold text-[var(--color-primary)]">
                    Personal details
                  </h3>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    Delivery details are entered at checkout
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="profile-name"
                      className="block text-xs font-bold text-[var(--color-primary)] mb-1.5"
                    >
                      Full name
                    </label>
                    <input
                      id="profile-name"
                      required
                      minLength={2}
                      value={profileName}
                      onChange={(e) => {
                        setProfileName(e.target.value);
                        setProfileError(null);
                      }}
                      className="input-editorial min-h-[44px]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="profile-email"
                      className="block text-xs font-bold text-[var(--color-primary)] mb-1.5"
                    >
                      Email address
                    </label>
                    <input
                      id="profile-email"
                      type="email"
                      required
                      value={profileEmail}
                      onChange={(e) => {
                        setProfileEmail(e.target.value);
                        setProfileError(null);
                      }}
                      className="input-editorial min-h-[44px]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="profile-phone"
                      className="block text-xs font-bold text-[var(--color-primary)] mb-1.5"
                    >
                      Mobile number
                    </label>
                    <input
                      id="profile-phone"
                      type="tel"
                      required
                      minLength={7}
                      value={profilePhone}
                      onChange={(e) => {
                        setProfilePhone(e.target.value);
                        setProfileError(null);
                      }}
                      className="input-editorial min-h-[44px]"
                    />
                  </div>
                </div>

                {profileError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl bg-[#fff2f3] border border-[var(--color-danger)]/35 px-3.5 py-2.5 text-xs font-semibold text-[#8c2432]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[var(--color-danger)]" />
                    <span>{profileError}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="btn-primary min-h-[44px]"
                  >
                    {savingProfile && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>{savingProfile ? "Saving..." : "Save details"}</span>
                  </button>
                  <button
                    type="button"
                    disabled={savingProfile}
                    onClick={() => {
                      setEditingProfile(false);
                      setProfileError(null);
                    }}
                    className="btn-outline !bg-[var(--color-surface)] min-h-[44px]"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </motion.section>

          {/* Order history section */}
          <section id="orders" aria-labelledby="orders-heading">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2
                  id="orders-heading"
                  className="font-display text-2xl sm:text-3xl font-bold text-[var(--color-primary)]"
                >
                  Order history
                </h2>
                <p className="mt-0.5 text-sm text-[var(--color-text-muted)]">
                  {ordersLoading
                    ? "Loading your orders..."
                    : orders.length === 1
                    ? "1 order placed"
                    : `${orders.length} orders placed`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void loadOrders()}
                disabled={ordersLoading}
                className="btn-outline min-h-[44px] !px-3.5"
              >
                <RefreshCw
                  className={cn("w-4 h-4", ordersLoading && "animate-spin")}
                />
                <span>Refresh</span>
              </button>
            </div>

            {ordersError && (
              <div
                role="alert"
                className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[var(--radius-card)] bg-[#fff2f3] border border-[var(--color-danger)]/35 px-4 py-3.5 text-sm text-[#8c2432]"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[var(--color-danger)]" />
                  <span className="font-medium">{ordersError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => void loadOrders()}
                  className="btn-outline !bg-white !border-[var(--color-danger)]/35 !text-[#8c2432] !text-xs min-h-[44px] shrink-0 self-start sm:self-center"
                >
                  Try again
                </button>
              </div>
            )}

            {ordersLoading ? (
              <div className="space-y-4" aria-busy="true" aria-label="Loading orders">
                <div className="h-44 rounded-[var(--radius-card)] bg-[var(--color-surface-muted)] animate-pulse" />
                <div className="h-44 rounded-[var(--radius-card)] bg-[var(--color-surface-muted)] animate-pulse" />
              </div>
            ) : orders.length === 0 && !ordersError ? (
              <div className="rounded-[var(--radius-banner)] bg-[var(--color-surface)] border border-[var(--color-border)] p-8 sm:p-10 text-center">
                <div className="mx-auto w-12 h-12 rounded-full bg-[var(--color-butter)]/75 flex items-center justify-center text-[var(--color-primary)] mb-4">
                  <ShoppingBag className="w-6 h-6" strokeWidth={1.8} />
                </div>
                <h3 className="font-display text-2xl font-bold text-[var(--color-primary)]">
                  No orders yet
                </h3>
                <p className="mt-2 text-sm text-[var(--color-text-muted)] max-w-md mx-auto">
                  Orders you place will show up here with shareable receipts and live status
                  updates.
                </p>
                <Link href="/shop" className="btn-primary mt-6 min-h-[44px]">
                  Shop sweets
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => {
                  const statusInfo = STATUS_META[order.status] ?? STATUS_META.pending;
                  const StatusIcon = statusInfo.icon;
                  return (
                    <article
                      key={order.id}
                      className="rounded-[var(--radius-card)] bg-[var(--color-surface)] border border-[var(--color-border)] overflow-hidden"
                    >
                      {/* Card header */}
                      <div className="flex flex-wrap items-center justify-between gap-3 bg-[var(--color-surface-muted)]/60 border-b border-[var(--color-border)] px-5 py-3.5">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                          <div>
                            <span className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-text-muted)]">
                              Order ID
                            </span>
                            <span className="text-sm font-bold text-[var(--color-primary)] tabular-nums">
                              {order.id}
                            </span>
                          </div>
                          <div>
                            <span className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-text-muted)]">
                              Placed
                            </span>
                            <span className="text-sm font-medium text-[var(--color-text)]">
                              {formatOrderDate(order.createdAt)}
                            </span>
                          </div>
                          <div>
                            <span className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-text-muted)]">
                              Total
                            </span>
                            <span className="text-sm font-bold text-[var(--color-primary)] tabular-nums">
                              {formatMoney(order.total, site.brand.currency)}
                            </span>
                          </div>
                        </div>

                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold",
                            statusInfo.className
                          )}
                        >
                          <StatusIcon className="w-3.5 h-3.5 shrink-0" />
                          <span>{statusInfo.label}</span>
                        </span>
                      </div>

                      {/* Line items */}
                      <div className="p-5 space-y-4">
                        <ul className="divide-y divide-[var(--color-border)]/70">
                          {order.items.map((item, idx) => (
                            <li
                              key={`${order.id}-${item.productId}-${idx}`}
                              className="flex items-center gap-3.5 py-2.5 first:pt-0 last:pb-0"
                            >
                              <img
                                src={safeImageSrc(item.image)}
                                alt={item.name}
                                className="w-12 h-12 rounded-xl object-cover bg-[var(--color-surface-muted)] shrink-0 border border-[var(--color-border)]/60"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-bold text-[var(--color-primary)] truncate">
                                  {item.name}
                                </p>
                                <p className="text-xs text-[var(--color-text-muted)]">
                                  {item.variantLabel} · Qty {item.quantity}
                                </p>
                              </div>
                              <p className="text-sm font-bold text-[var(--color-primary)] tabular-nums shrink-0">
                                {formatMoney(
                                  item.unitPrice * item.quantity,
                                  site.brand.currency
                                )}
                              </p>
                            </li>
                          ))}
                        </ul>

                        {/* Payment, actions & totals footer */}
                        <div className="pt-4 border-t border-[var(--color-border)]/70 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-xs text-[var(--color-text-muted)]">
                          <div className="space-y-3">
                            <div>
                              <p className="font-semibold text-[var(--color-primary)]">
                                {order.customer.name} · {order.customer.phone}
                              </p>
                              <p className="mt-0.5">
                                Paid via {formatPaymentMethod(order.paymentMethod)}
                                {order.couponCode ? ` · Coupon ${order.couponCode}` : ""}
                              </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <Link
                                href={`/orders/${order.id}`}
                                className="btn-outline !py-1.5 !px-3.5 !text-xs min-h-[38px]"
                              >
                                <FileText className="w-3.5 h-3.5" />
                                <span>View receipt</span>
                              </Link>
                              <a
                                href={buildOrderWhatsAppConfirmationUrl(order, site)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-full bg-[#1f7a4d] hover:bg-[#18633e] text-white font-semibold px-3.5 py-1.5 text-xs min-h-[38px] transition-colors"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>Share receipt</span>
                              </a>
                              <a
                                href={buildOrderWhatsAppQueryUrl(order, site)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-outline !py-1.5 !px-3.5 !text-xs min-h-[38px]"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>Order query</span>
                              </a>
                            </div>
                          </div>

                          <dl className="grid grid-cols-2 gap-x-6 gap-y-1 text-right sm:min-w-[190px] tabular-nums">
                            <dt>Subtotal</dt>
                            <dd className="font-semibold text-[var(--color-text)]">
                              {formatMoney(order.subtotal, site.brand.currency)}
                            </dd>
                            <dt>Delivery</dt>
                            <dd className="font-semibold text-[var(--color-text)]">
                              {order.deliveryFee === 0
                                ? "Free"
                                : formatMoney(order.deliveryFee, site.brand.currency)}
                            </dd>
                            {order.discount > 0 && (
                              <>
                                <dt>Discount</dt>
                                <dd className="font-semibold text-[var(--color-primary)]">
                                  -{formatMoney(order.discount, site.brand.currency)}
                                </dd>
                              </>
                            )}
                          </dl>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
