import crypto from "crypto";
import { NextResponse } from "next/server";
import {
  hashPassword,
  setCustomerSessionCookie,
  toPublicUser,
} from "@/lib/customer-auth";
import { getStoreRepository } from "@/lib/repositories";
import { signupRequestSchema, type User } from "@/lib/schemas";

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

    const parsed = signupRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            "Please check your signup details.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const repo = getStoreRepository();
    const existing = await repo.findUserByEmail(parsed.data.email);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const newUser: User = {
      id: `usr-${crypto.randomUUID()}`,
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      passwordHash: hashPassword(parsed.data.password),
      createdAt: new Date().toISOString(),
    };

    let created: User;
    try {
      created = await repo.createUser(newUser);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not create account.";
      if (message.toLowerCase().includes("already exists")) {
        return NextResponse.json({ error: message }, { status: 409 });
      }
      throw err;
    }

    const publicUser = toPublicUser(created);
    await setCustomerSessionCookie(publicUser, isHttpsRequest(req));
    return NextResponse.json({ user: publicUser }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Signup failed." },
      { status: 500 }
    );
  }
}
