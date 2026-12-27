"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Box,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  MessageCircle,
  Printer,
  Truck,
  XCircle,
} from "lucide-react";
import type { Order, OrderStatus, SiteConfig } from "@/lib/schemas";
import type { OrderConfirmationPayload } from "@/lib/notifications";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { formatPaymentLabel } from "@/lib/whatsapp";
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

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function OrderReceiptClient({
  site,
  order,
  confirmation,
}: {
  site: SiteConfig;
  order: Order;
  confirmation: OrderConfirmationPayload;
}) {
  const [copied, setCopied] = useState(false);
  const statusInfo = STATUS_META[order.status] ?? STATUS_META.pending;
  const StatusIcon = statusInfo.icon;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(confirmation.summaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 pt-7 pb-16">
      <div className="print:hidden mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/account#orders"
          className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-[var(--color-primary)] hover:opacity-75"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to orders</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="btn-outline !px-4 !py-2 !text-xs min-h-[40px]"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? "Copied" : "Copy summary"}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-outline !px-4 !py-2 !text-xs min-h-[40px]"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print receipt</span>
          </button>
        </div>
      </div>

      {/* Receipt Paper Card */}
      <article className="overflow-hidden rounded-[var(--radius-banner)] bg-[var(--color-surface)] border border-[var(--color-border)] shadow-[0_18px_45px_-28px_rgba(87,37,56,0.28)] print:shadow-none print:border-[var(--color-border)]">
        {/* Top brand band */}
        <div className="bg-[var(--color-sage)]/70 border-b border-[var(--color-border)] px-6 py-6 sm:px-8 sm:py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-[var(--color-primary)]">
              <BrandIcon name={site.brand.logoIcon} className="w-5 h-5" />
              <span className="font-display text-xl font-bold">{site.brand.name}</span>
            </div>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[var(--color-primary)]">
              Order Confirmation
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-[var(--color-primary)]/80">
              {order.id} · Placed {formatDateTime(order.createdAt)}
            </p>
          </div>

          <span
            className={cn(
              "inline-flex items-center gap-1.5 self-start sm:self-center rounded-full border px-3.5 py-1.5 text-xs font-bold",
              statusInfo.className
            )}
          >
            <StatusIcon className="w-3.5 h-3.5 shrink-0" />
            <span>{statusInfo.label}</span>
          </span>
        </div>

        <div className="p-6 sm:p-8 space-y-7">
          {/* Customer & delivery summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-text-muted)] mb-1.5">
                Recipient
              </p>
              <p className="font-bold text-[var(--color-primary)]">{order.customer.name}</p>
              <p className="text-[var(--color-text-muted)]">{order.customer.phone}</p>
              {order.userEmail && (
                <p className="text-[var(--color-text-muted)] break-all">{order.userEmail}</p>
              )}
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-text-muted)] mb-1.5">
                Delivery &amp; Payment
              </p>
              <p className="text-[var(--color-text)]">
                {order.customer.address}, {order.customer.city} – {order.customer.pincode}
              </p>
              <p className="mt-1 text-[var(--color-text-muted)]">
                {formatPaymentLabel(order.paymentMethod)}
                {order.couponCode ? ` · Coupon ${order.couponCode}` : ""}
              </p>
            </div>
          </div>

          {/* Itemized list */}
          <div className="border-t border-[var(--color-border)] pt-6">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-text-muted)] mb-4">
              Items Ordered
            </h2>
            <ul className="divide-y divide-[var(--color-border)]/70">
              {order.items.map((item, idx) => (
                <li
                  key={`${order.id}-${item.productId}-${idx}`}
                  className="flex items-center gap-3.5 py-3 first:pt-0 last:pb-0"
                >
                  <img
                    src={safeImageSrc(item.image)}
                    alt={item.name}
                    className="w-12 h-12 rounded-xl object-cover bg-[var(--color-surface-muted)] border border-[var(--color-border)]/60 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-sm text-[var(--color-primary)] truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-[var(--color-text-muted)]">
                      {item.variantLabel} · Qty {item.quantity} ×{" "}
                      {formatMoney(item.unitPrice, site.brand.currency)}
                    </p>
                  </div>
                  <p className="font-bold text-sm text-[var(--color-primary)] tabular-nums shrink-0">
                    {formatMoney(item.unitPrice * item.quantity, site.brand.currency)}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          {/* Totals */}
          <dl className="border-t border-[var(--color-border)] pt-5 space-y-2 text-sm max-w-xs ml-auto tabular-nums">
            <div className="flex justify-between gap-6">
              <dt className="text-[var(--color-text-muted)]">Subtotal</dt>
              <dd className="font-semibold text-[var(--color-text)]">
                {formatMoney(order.subtotal, site.brand.currency)}
              </dd>
            </div>
            <div className="flex justify-between gap-6">
              <dt className="text-[var(--color-text-muted)]">Delivery</dt>
              <dd className="font-semibold text-[var(--color-text)]">
                {order.deliveryFee === 0
                  ? "Free"
                  : formatMoney(order.deliveryFee, site.brand.currency)}
              </dd>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between gap-6">
                <dt className="text-[var(--color-text-muted)]">
                  Discount{order.couponCode ? ` (${order.couponCode})` : ""}
                </dt>
                <dd className="font-semibold text-[var(--color-primary)]">
                  -{formatMoney(order.discount, site.brand.currency)}
                </dd>
              </div>
            )}
            <div className="pt-2.5 border-t border-[var(--color-border)] flex justify-between gap-6 text-base">
              <dt className="font-bold text-[var(--color-primary)]">Total</dt>
              <dd className="font-bold text-lg text-[var(--color-primary)]">
                {formatMoney(order.total, site.brand.currency)}
              </dd>
            </div>
          </dl>

          {/* WhatsApp share & support actions */}
          <div className="print:hidden border-t border-[var(--color-border)] pt-6 flex flex-wrap items-center gap-3">
            <a
              href={confirmation.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1f7a4d] hover:bg-[#18633e] text-white font-semibold text-sm px-5 py-3 min-h-[46px] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Share on WhatsApp</span>
            </a>
            <a
              href={confirmation.whatsappQueryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline min-h-[46px]"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Ask about this order</span>
            </a>
          </div>
        </div>
      </article>
    </div>
  );
}
