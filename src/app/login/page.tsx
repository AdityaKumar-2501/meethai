import type { Metadata } from "next";
import { AuthCardClient } from "@/components/auth/AuthCardClient";

export const metadata: Metadata = {
  title: "Sign in — Mithai & Co.",
  description: "Sign in to view your orders and check out faster.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const resolved = await searchParams;
  const rawNext = Array.isArray(resolved.next) ? resolved.next[0] : resolved.next;
  return <AuthCardClient mode="login" nextPath={rawNext} />;
}
