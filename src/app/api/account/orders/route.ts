import { NextResponse } from "next/server";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { getStoreRepository } from "@/lib/repositories";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentCustomer();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in to view your orders." },
      { status: 401 }
    );
  }

  const orders = await getStoreRepository().listOrdersByUser(user.id);
  return NextResponse.json({ orders });
}
