import { NextResponse } from "next/server";
import { verifyAdminApiSecret } from "@/lib/auth";
import { getStoreRepository } from "@/lib/repositories";
import { themeConfigSchema } from "@/lib/schemas";
import { revalidateStorefront } from "@/lib/revalidate";

export async function PUT(req: Request) {
  if (!verifyAdminApiSecret(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const parsed = themeConfigSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid theme config" },
        { status: 400 }
      );
    }
    const updated = await getStoreRepository().updateTheme(parsed.data);
    revalidateStorefront();
    return NextResponse.json({ theme: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save theme" },
      { status: 500 }
    );
  }
}
