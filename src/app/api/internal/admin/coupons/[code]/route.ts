import { NextResponse } from "next/server";
import { verifyAdminApiSecret } from "@/lib/auth";
import { getStoreRepository } from "@/lib/repositories";

export async function DELETE(
  req: Request,
  context: { params: Promise<{ code: string }> }
) {
  if (!verifyAdminApiSecret(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { code } = await context.params;
    await getStoreRepository().deleteCoupon(decodeURIComponent(code));
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete coupon" },
      { status: 500 }
    );
  }
}
