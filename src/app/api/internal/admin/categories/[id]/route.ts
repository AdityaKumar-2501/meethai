import { NextResponse } from "next/server";
import { verifyAdminApiSecret } from "@/lib/auth";
import { getStoreRepository } from "@/lib/repositories";
import { revalidateStorefront } from "@/lib/revalidate";

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyAdminApiSecret(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { id } = await context.params;
    await getStoreRepository().deleteCategory(id);
    revalidateStorefront();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete category" },
      { status: 500 }
    );
  }
}
