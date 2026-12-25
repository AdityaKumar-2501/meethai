import { NextResponse } from "next/server";
import { verifyAdminApiSecret } from "@/lib/auth";
import { getStoreRepository } from "@/lib/repositories";
import { productSchema } from "@/lib/schemas";
import { revalidateStorefront } from "@/lib/revalidate";

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyAdminApiSecret(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = productSchema.safeParse({ ...body, id });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid product data" },
        { status: 400 }
      );
    }
    const saved = await getStoreRepository().saveProduct(parsed.data);
    revalidateStorefront();
    return NextResponse.json({ product: saved });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update product" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyAdminApiSecret(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { id } = await context.params;
    await getStoreRepository().deleteProduct(id);
    revalidateStorefront();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete product" },
      { status: 500 }
    );
  }
}
