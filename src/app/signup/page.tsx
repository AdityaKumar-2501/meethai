import type { Metadata } from "next";
import { AuthCardClient } from "@/components/auth/AuthCardClient";

export const metadata: Metadata = {
  title: "Create account — Mithai & Co.",
  description: "Create an account to save your details and track orders.",
};

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const resolved = await searchParams;
  const rawNext = Array.isArray(resolved.next) ? resolved.next[0] : resolved.next;
  return <AuthCardClient mode="signup" nextPath={rawNext} />;
}
