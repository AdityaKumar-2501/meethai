import { NextResponse } from "next/server";
import { getStoreRepository } from "@/lib/repositories";

export const dynamic = "force-dynamic";

export async function GET() {
  const repo = getStoreRepository();
  const [site, theme, categories, products] = await Promise.all([
    repo.getSiteConfig(),
    repo.getTheme(),
    repo.listCategories(),
    repo.listProducts({ includeInactive: false }),
  ]);

  return NextResponse.json({ site, theme, categories, products });
}
