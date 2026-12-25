import { NextResponse } from "next/server";
import { z } from "zod";
import { getStoreRepository } from "@/lib/repositories";
import { calculateCouponDiscount } from "@/lib/pricing";

const requestSchema = z.object({
  code: z.string().trim().min(1, "Enter a coupon code"),
  subtotal: z.number().min(0),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid coupon request" },
        { status: 400 }
      );
    }

    const repo = getStoreRepository();
    const coupon = await repo.getCouponByCode(parsed.data.code);
    if (!coupon) {
      return NextResponse.json(
        { error: `Coupon "${parsed.data.code.toUpperCase()}" not found.` },
        { status: 404 }
      );
    }

    const result = calculateCouponDiscount(parsed.data.subtotal, coupon);
    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ coupon, discount: result.discount });
  } catch {
    return NextResponse.json({ error: "Unable to validate coupon." }, { status: 500 });
  }
}
