import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { getNotificationAdapter } from "@/lib/notifications";
import { getStoreRepository } from "@/lib/repositories";
import { OrderReceiptClient } from "@/components/store/OrderReceiptClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order Confirmation",
  robots: { index: false, follow: false },
};

export default async function OrderReceiptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentCustomer();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/orders/${id}`)}`);
  }

  const repo = getStoreRepository();
  const [site, order] = await Promise.all([
    repo.getSiteConfig(),
    repo.getOrderById(id),
  ]);

  if (!order || order.userId !== user.id) {
    notFound();
  }

  const confirmation = await getNotificationAdapter().sendOrderConfirmation(
    order,
    site
  );

  return (
    <OrderReceiptClient site={site} order={order} confirmation={confirmation} />
  );
}
