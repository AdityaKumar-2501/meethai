import { NextResponse } from "next/server";
import {
  getCurrentCustomer,
  setCustomerSessionCookie,
  toPublicUser,
} from "@/lib/customer-auth";
import { getStoreRepository } from "@/lib/repositories";
import { updateProfileRequestSchema } from "@/lib/schemas";

export async function PATCH(req: Request) {
  try {
    const currentUser = await getCurrentCustomer();
    if (!currentUser) {
      return NextResponse.json(
        { error: "Sign in to update your personal details." },
        { status: 401 }
      );
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 }
      );
    }

    const parsed = updateProfileRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            "Check your name, email, and mobile number.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    let updated;
    try {
      updated = await getStoreRepository().updateUser({
        id: currentUser.id,
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone,
      });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not update account details.";
      const isConflict = /already exists/i.test(msg);
      const isNotFound = /not found/i.test(msg);
      return NextResponse.json(
        { error: msg },
        { status: isConflict ? 409 : isNotFound ? 404 : 500 }
      );
    }

    const publicUser = toPublicUser(updated);
    const proto = req.headers.get("x-forwarded-proto") ?? new URL(req.url).protocol;
    await setCustomerSessionCookie(publicUser, proto.startsWith("https"));

    return NextResponse.json({ user: publicUser });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not update your personal details.",
      },
      { status: 500 }
    );
  }
}
