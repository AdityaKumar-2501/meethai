import type { Metadata } from "next";
import { AccountClient } from "@/components/account/AccountClient";

export const metadata: Metadata = {
  title: "Account & orders — Mithai & Co.",
  description: "View your profile details and track orders from Mithai & Co.",
};

export default function AccountPage() {
  return <AccountClient />;
}
