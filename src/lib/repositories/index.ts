import { JsonStoreRepository } from "./json-store";
import { UpstashRedisStoreRepository } from "./upstash-store";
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
 * Automatically uses Upstash Redis on Vercel whenever either
 * `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` OR
 * `KV_REST_API_URL` + `KV_REST_API_TOKEN` (injected by Vercel Upstash integration)
 * are set, and falls back to `content/*.json` locally.
 */
export function getStoreRepository(): StoreRepository {
  if (!cachedRepo) {
    const redisUrl = (
      process.env.UPSTASH_REDIS_REST_URL ||
      process.env.KV_REST_API_URL ||
      ""
    ).trim();
    const redisToken = (
      process.env.UPSTASH_REDIS_REST_TOKEN ||
      process.env.KV_REST_API_TOKEN ||
      ""
    ).trim();
    const adapter = process.env.STORAGE_ADAPTER?.toLowerCase();

    if ((adapter === "upstash" || !adapter || adapter === "json") && redisUrl && redisToken) {
      cachedRepo = new UpstashRedisStoreRepository(redisUrl, redisToken);
    } else {
      cachedRepo = new JsonStoreRepository();
    }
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
