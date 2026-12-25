import { NextResponse } from "next/server";
import {
  setCustomerSessionCookie,
  toPublicUser,
  verifyPassword,
} from "@/lib/customer-auth";
import { getStoreRepository } from "@/lib/repositories";
import { loginRequestSchema } from "@/lib/schemas";

function isHttpsRequest(req: Request): boolean {
  const proto =
    req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ??
    new URL(req.url).protocol;
  return proto.startsWith("https");
}

export async function POST(req: Request) {
  try {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 }
      );
    }

    const parsed = loginRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Enter your email and password.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const repo = getStoreRepository();
    const user = await repo.findUserByEmail(parsed.data.email);
    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Incorrect email or password." },
        { status: 401 }
      );
    }

    const publicUser = toPublicUser(user);
    await setCustomerSessionCookie(publicUser, isHttpsRequest(req));
    return NextResponse.json({ user: publicUser }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
