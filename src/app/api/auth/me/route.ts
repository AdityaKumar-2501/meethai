import { NextResponse } from "next/server";
import { getCurrentCustomer } from "@/lib/customer-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentCustomer();
  return NextResponse.json({ user });
}
