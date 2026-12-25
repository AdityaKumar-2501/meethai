import { NextResponse } from "next/server";
import { verifyAdminApiSecret } from "@/lib/auth";
import { getStoreRepository } from "@/lib/repositories";
import { categorySchema } from "@/lib/schemas";
import { revalidateStorefront } from "@/lib/revalidate";

export async function POST(req: Request) {
  if (!verifyAdminApiSecret(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const parsed = categorySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid category data" },
        { status: 400 }
      );
    }
    const saved = await getStoreRepository().saveCategory(parsed.data);
    revalidateStorefront();
    return NextResponse.json({ category: saved });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save category" },
      { status: 500 }
    );
  }
}
