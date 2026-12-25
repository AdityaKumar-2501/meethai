import { NextResponse } from "next/server";
import { verifyAdminApiSecret } from "@/lib/auth";
import { getStoreRepository } from "@/lib/repositories";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!verifyAdminApiSecret(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const repo = getStoreRepository();
  const [site, theme, categories, products, coupons, orders] = await Promise.all([
    repo.getSiteConfig(),
    repo.getTheme(),
    repo.listCategories(),
    repo.listProducts({ includeInactive: true }),
    repo.listCoupons(),
    repo.listOrders(),
  ]);
  return NextResponse.json({ site, theme, categories, products, coupons, orders });
}
