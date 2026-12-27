import type { Order, SiteConfig } from "./schemas";
import {
  buildOrderReceiptText,
  buildOrderWhatsAppConfirmationUrl,
  buildOrderWhatsAppQueryUrl,
} from "./whatsapp";

export interface OrderConfirmationPayload {
  receiptPath: string;
  whatsappUrl: string;
  whatsappQueryUrl: string;
  summaryText: string;
  deliveryChannel: "whatsapp_share" | "whatsapp_cloud" | "email";
}

/**
 * Outbound order notification contract.
 * Default implementation builds a verified, shareable receipt + pre-filled
 * WhatsApp confirmation link with zero third-party credentials required.
 * Swap in Resend / Twilio / Meta WhatsApp Cloud API here later without
 * touching checkout routes or UI components.
 */
export interface NotificationAdapter {
  sendOrderConfirmation(
    order: Order,
    site: SiteConfig
  ): Promise<OrderConfirmationPayload>;
}

class WhatsAppShareNotificationAdapter implements NotificationAdapter {
  async sendOrderConfirmation(
    order: Order,
    site: SiteConfig
  ): Promise<OrderConfirmationPayload> {
    return {
      receiptPath: `/orders/${order.id}`,
      whatsappUrl: buildOrderWhatsAppConfirmationUrl(order, site),
      whatsappQueryUrl: buildOrderWhatsAppQueryUrl(order, site),
      summaryText: buildOrderReceiptText(order, site),
      deliveryChannel: "whatsapp_share",
    };
  }
}

let cachedNotifier: NotificationAdapter | null = null;

export function getNotificationAdapter(): NotificationAdapter {
  if (!cachedNotifier) {
    cachedNotifier = new WhatsAppShareNotificationAdapter();
  }
  return cachedNotifier;
}
