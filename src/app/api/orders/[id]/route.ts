import { NextResponse } from "next/server";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { getNotificationAdapter } from "@/lib/notifications";
import { getStoreRepository } from "@/lib/repositories";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentCustomer();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in to view this order receipt." },
      { status: 401 }
    );
  }

  const { id } = await context.params;
  const repo = getStoreRepository();
  const [site, order] = await Promise.all([
    repo.getSiteConfig(),
    repo.getOrderById(id),
  ]);

  // Enforce strict ownership without leaking whether another user's order exists
  if (!order || order.userId !== user.id) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const confirmation = await getNotificationAdapter().sendOrderConfirmation(
    order,
    site
  );

  return NextResponse.json({ order, confirmation });
}
