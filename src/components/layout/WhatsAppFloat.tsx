"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { buildGeneralWhatsAppQueryUrl } from "@/lib/whatsapp";

/**
 * Floating WhatsApp concierge button for instant customer queries.
 * Positioned above the mobile bottom navigation bar and hidden on
 * pages with full-width bottom action bars (`/checkout`, `/products/*`).
 */
export function WhatsAppFloat() {
  const { site } = useStore();
  const pathname = usePathname();

  if (
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/products/") ||
    pathname === "/checkout" ||
    pathname?.startsWith("/orders/")
  ) {
    return null;
  }

  const href = buildGeneralWhatsAppQueryUrl(site);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat with ${site.brand.name} on WhatsApp`}
      className="print:hidden group fixed bottom-[5.25rem] md:bottom-6 right-4 md:right-6 z-30 inline-flex items-center gap-2 rounded-full bg-[#1f7a4d] hover:bg-[#18633e] text-white shadow-[0_12px_28px_-10px_rgba(31,122,77,0.6)] p-3.5 md:px-4 md:py-3 transition-all hover:-translate-y-0.5 active:scale-95"
    >
      <MessageCircle className="w-5 h-5 shrink-0" strokeWidth={2} />
      <span className="hidden md:inline text-xs font-bold tracking-wide whitespace-nowrap">
        WhatsApp Help
      </span>
    </a>
  );
}
