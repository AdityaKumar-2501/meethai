import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { storefrontAdminFetch } from "@/lib/storefront-client";

export const dynamic = "force-dynamic";

async function forward(
  req: Request,
  context: { params: Promise<{ path: string[] }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { path } = await context.params;
  const safePath = path.map((seg) => encodeURIComponent(seg)).join("/");

  const contentType = req.headers.get("content-type") ?? "";
  let body: BodyInit | undefined;
  const headers = new Headers();

  if (req.method !== "GET" && req.method !== "HEAD") {
    if (contentType.includes("multipart/form-data")) {
      body = await req.formData();
    } else {
      body = await req.text();
      if (contentType) headers.set("Content-Type", contentType);
    }
  }

  try {
    const upstream = await storefrontAdminFetch(safePath, {
      method: req.method,
      headers,
      body,
    });
    const text = await upstream.text();
    return new NextResponse(text, {
      status: upstream.status,
      headers: {
        "Content-Type": upstream.headers.get("content-type") ?? "application/json",
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Could not reach storefront API: ${err.message}`
            : "Could not reach storefront API.",
      },
      { status: 502 }
    );
  }
}

export const GET = forward;
export const POST = forward;
export const PUT = forward;
export const PATCH = forward;
export const DELETE = forward;
