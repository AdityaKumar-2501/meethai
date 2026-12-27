import { NextResponse } from "next/server";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { getNotificationAdapter } from "@/lib/notifications";
import { checkoutRequestSchema, type Order } from "@/lib/schemas";
import { getCheckoutAdapter, getStoreRepository } from "@/lib/repositories";
import { calculateTotals, resolveOrderItems } from "@/lib/pricing";

export async function POST(req: Request) {
  try {
    const user = await getCurrentCustomer();
    if (!user) {
      return NextResponse.json(
        { error: "Sign in or create an account before placing an order." },
        { status: 401 }
      );
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 }
      );
    }

    const parsed = checkoutRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Please check your checkout details.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const repo = getStoreRepository();
    const [site, products, existingOrders] = await Promise.all([
      repo.getSiteConfig(),
      repo.listProducts({ includeInactive: false }),
      repo.listOrders(),
    ]);

    let pricedItems;
    try {
      pricedItems = resolveOrderItems(parsed.data.items, products);
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Invalid cart items" },
        { status: 400 }
      );
    }

    const subtotal = pricedItems.reduce((sum, item) => sum + item.lineTotal, 0);

    const coupon = parsed.data.couponCode
      ? await repo.getCouponByCode(parsed.data.couponCode)
      : null;

    const totals = calculateTotals({
      subtotal,
      shipping: site.shipping,
      coupon,
    });

    const nextNum =
      existingOrders.reduce((max, o) => {
        const match = o.id.match(/(\d+)$/);
        const n = match ? Number(match[1]) : 1000;
        return Math.max(max, n);
      }, 1000) + 1;

    const orderId = `ORD-${nextNum}`;
    const checkout = getCheckoutAdapter();

    try {
      await repo.decrementVariantStock(parsed.data.items);
    } catch (err) {
      return NextResponse.json(
        {
          error:
            err instanceof Error
              ? err.message
              : "Insufficient stock for one or more items.",
        },
        { status: 409 }
      );
    }

    await checkout.createPaymentIntent({
      orderId,
      amount: totals.total,
      currency: site.brand.currency.code,
      method: parsed.data.paymentMethod,
    });

    const order: Order = {
      id: orderId,
      createdAt: new Date().toISOString(),
      status: checkout.mode === "demo" ? "confirmed" : "pending",
      userId: user.id,
      userEmail: user.email,
      customer: parsed.data.customer,
      paymentMethod: parsed.data.paymentMethod,
      paymentDetail: parsed.data.paymentDetail || undefined,
      items: pricedItems.map((i) => ({
        productId: i.productId,
        name: i.name,
        variantLabel: i.variantLabel,
        unitPrice: i.unitPrice,
        quantity: i.quantity,
        image: i.image,
      })),
      subtotal: totals.subtotal,
      deliveryFee: totals.deliveryFee,
      discount: totals.discount,
      couponCode: totals.appliedCoupon?.code,
      total: totals.total,
    };

    const saved = await repo.createOrder(order);
    const confirmation = await getNotificationAdapter().sendOrderConfirmation(
      saved,
      site
    );
    return NextResponse.json(
      { order: saved, mode: checkout.mode, confirmation },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not place order." },
      { status: 500 }
    );
  }
}
