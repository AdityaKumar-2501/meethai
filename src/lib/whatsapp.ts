import type { Order, SiteConfig } from "./schemas";
import { formatMoney } from "./utils";

/**
 * Strips non-digits from a configured WhatsApp or phone number so wa.me links
 * always resolve cleanly (e.g. "+91 98200 12345" -> "919820012345").
 */
export function normalizeWhatsAppNumber(raw: string | undefined): string {
  return (raw ?? "").replace(/[^\d]/g, "");
}

export function getStoreWhatsAppNumber(site: SiteConfig): string {
  return normalizeWhatsAppNumber(site.brand.whatsappNumber || site.brand.phone);
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = normalizeWhatsAppNumber(phone);
  const encoded = encodeURIComponent(message);
  return digits
    ? `https://wa.me/${digits}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
}

export function formatPaymentLabel(method: Order["paymentMethod"]): string {
  switch (method) {
    case "upi":
      return "UPI";
    case "card":
      return "Credit / Debit Card";
    case "cod":
      return "Cash on Delivery";
  }
}

export function buildOrderReceiptText(order: Order, site: SiteConfig): string {
  const currency = site.brand.currency;
  const itemLines = order.items.map(
    (item) =>
      `• ${item.name} (${item.variantLabel}) × ${item.quantity} — ${formatMoney(
        item.unitPrice * item.quantity,
        currency
      )}`
  );

  const lines = [
    `${site.brand.name} — Order Confirmation`,
    `Order ID: ${order.id}`,
    `Status: ${order.status.charAt(0).toUpperCase() + order.status.slice(1)}`,
    `Customer: ${order.customer.name} (${order.customer.phone})`,
    `Delivery: ${order.customer.address}, ${order.customer.city} – ${order.customer.pincode}`,
    `Payment: ${formatPaymentLabel(order.paymentMethod)}`,
    "",
    "Items:",
    ...itemLines,
    "",
    `Subtotal: ${formatMoney(order.subtotal, currency)}`,
    `Delivery: ${
      order.deliveryFee === 0 ? "Free" : formatMoney(order.deliveryFee, currency)
    }`,
  ];

  if (order.discount > 0) {
    lines.push(
      `Discount${order.couponCode ? ` (${order.couponCode})` : ""}: -${formatMoney(
        order.discount,
        currency
      )}`
    );
  }

  lines.push(`Total: ${formatMoney(order.total, currency)}`);
  return lines.join("\n");
}

export function buildOrderWhatsAppConfirmationUrl(
  order: Order,
  site: SiteConfig
): string {
  const message = `${buildOrderReceiptText(order, site)}\n\nPlease share dispatch updates for this order.`;
  return buildWhatsAppUrl(getStoreWhatsAppNumber(site), message);
}

export function buildOrderWhatsAppQueryUrl(
  order: Order,
  site: SiteConfig
): string {
  const message = `Hi ${site.brand.name}, I have a query about my order ${order.id} (placed for ${order.customer.name}).`;
  return buildWhatsAppUrl(getStoreWhatsAppNumber(site), message);
}

export function buildProductWhatsAppQueryUrl(
  productName: string,
  variantLabel: string | undefined,
  site: SiteConfig
): string {
  const variantPart = variantLabel ? ` (${variantLabel})` : "";
  const message = `Hi ${site.brand.name}, I have a question about ${productName}${variantPart}.`;
  return buildWhatsAppUrl(getStoreWhatsAppNumber(site), message);
}

export function buildGeneralWhatsAppQueryUrl(site: SiteConfig): string {
  const message = `Hi ${site.brand.name}, I have a query about your sweets, namkeen, or gift hampers.`;
  return buildWhatsAppUrl(getStoreWhatsAppNumber(site), message);
}
