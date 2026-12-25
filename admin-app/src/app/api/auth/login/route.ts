import { NextResponse } from "next/server";
import { z } from "zod";
import { setAdminSessionCookie, verifyAdminCredentials } from "@/lib/admin-auth";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid admin email"),
  password: z.string().min(1, "Enter your password"),
});

export async function POST(req: Request) {
  try {
    const parsed = loginSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Enter email and password." },
        { status: 400 }
      );
    }
    if (!verifyAdminCredentials(parsed.data.email, parsed.data.password)) {
      return NextResponse.json(
        { error: "Incorrect admin email or password." },
        { status: 401 }
      );
    }
    const proto = req.headers.get("x-forwarded-proto") ?? new URL(req.url).protocol;
    await setAdminSessionCookie(parsed.data.email, proto.startsWith("https"));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Sign in failed." }, { status: 500 });
  }
}
