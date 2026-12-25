import type { Coupon, Product, SiteConfig } from "./schemas";

export interface PricedLineItem {
  productId: string;
  variantId: string;
  name: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  image: string;
  lineTotal: number;
}

export interface CartTotals {
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  freeShippingRemaining: number;
  appliedCoupon: Coupon | null;
  couponError: string | null;
}

export function calculateCouponDiscount(
  subtotal: number,
  coupon: Coupon | null | undefined
): { discount: number; error: string | null } {
  if (!coupon) {
    return { discount: 0, error: null };
  }
  if (!coupon.active) {
    return { discount: 0, error: "This coupon is no longer active." };
  }
  if (subtotal < coupon.minSubtotal) {
    return {
      discount: 0,
      error: `Minimum order of ₹${coupon.minSubtotal} required for ${coupon.code}.`,
    };
  }
  const raw =
    coupon.type === "percent"
      ? Math.round((subtotal * coupon.value) / 100)
      : Math.round(coupon.value);
  return { discount: Math.min(subtotal, Math.max(0, raw)), error: null };
}

export function calculateTotals(params: {
  subtotal: number;
  shipping: SiteConfig["shipping"];
  coupon?: Coupon | null;
}): CartTotals {
  const subtotal = Math.max(0, Math.round(params.subtotal));
  const deliveryFee =
    subtotal === 0 || subtotal >= params.shipping.freeShippingThreshold
      ? 0
      : Math.round(params.shipping.flatRate);

  const freeShippingRemaining = Math.max(
    0,
    params.shipping.freeShippingThreshold - subtotal
  );

  const { discount, error } = calculateCouponDiscount(subtotal, params.coupon);
  const total = Math.max(0, subtotal + deliveryFee - discount);

  return {
    subtotal,
    deliveryFee,
    discount,
    total,
    freeShippingRemaining,
    appliedCoupon: error ? null : params.coupon ?? null,
    couponError: error,
  };
}

export function resolveOrderItems(
  requested: Array<{ productId: string; variantId: string; quantity: number }>,
  products: Product[]
): PricedLineItem[] {
  const byId = new Map(products.map((p) => [p.id, p]));
  const items: PricedLineItem[] = [];

  for (const entry of requested) {
    const product = byId.get(entry.productId);
    if (!product || !product.active) {
      throw new Error(`Product "${entry.productId}" is unavailable.`);
    }
    const variant = product.variants.find((v) => v.id === entry.variantId);
    if (!variant) {
      throw new Error(`Variant "${entry.variantId}" not found for ${product.name}.`);
    }
    const unitPrice = Math.round(variant.price);
    items.push({
      productId: product.id,
      variantId: variant.id,
      name: product.name,
      variantLabel: variant.label,
      unitPrice,
      quantity: entry.quantity,
      image: product.images[0],
      lineTotal: unitPrice * entry.quantity,
    });
  }

  return items;
}
