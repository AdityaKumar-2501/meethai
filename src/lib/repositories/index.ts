import { JsonStoreRepository } from "./json-store";
import type { CheckoutAdapter, StoreRepository } from "./types";

class DemoCheckoutAdapter implements CheckoutAdapter {
  readonly mode = "demo" as const;

  async createPaymentIntent(params: {
    orderId: string;
    amount: number;
    currency: string;
    method: "upi" | "card" | "cod";
  }) {
    return {
      referenceId: `DEMO-${params.orderId}`,
      status: "demo_confirmed" as const,
    };
  }
}

let cachedRepo: StoreRepository | null = null;
let cachedCheckout: CheckoutAdapter | null = null;

/**
 * Dependency factory for storage.
 * When migrating to Prisma/Postgres/Supabase, switch on process.env.STORAGE_ADAPTER here.
 */
export function getStoreRepository(): StoreRepository {
  if (!cachedRepo) {
    cachedRepo = new JsonStoreRepository();
  }
  return cachedRepo;
}

/**
 * Dependency factory for checkout.
 * When integrating Razorpay/Stripe, switch on process.env.CHECKOUT_ADAPTER here.
 */
export function getCheckoutAdapter(): CheckoutAdapter {
  if (!cachedCheckout) {
    cachedCheckout = new DemoCheckoutAdapter();
  }
  return cachedCheckout;
}
