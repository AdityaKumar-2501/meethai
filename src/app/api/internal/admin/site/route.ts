import { NextResponse } from "next/server";
import { verifyAdminApiSecret } from "@/lib/auth";
import { getStoreRepository } from "@/lib/repositories";
import { siteConfigSchema } from "@/lib/schemas";
import { revalidateStorefront } from "@/lib/revalidate";

export async function PUT(req: Request) {
  if (!verifyAdminApiSecret(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const parsed = siteConfigSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid site config" },
        { status: 400 }
      );
    }
    const updated = await getStoreRepository().updateSiteConfig(parsed.data);
    revalidateStorefront();
    return NextResponse.json({ site: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save site config" },
      { status: 500 }
    );
  }
}
