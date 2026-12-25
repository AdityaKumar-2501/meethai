import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { SiteConfig, Tone } from "./schemas";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const STOREFRONT_PUBLIC_URL = (
  process.env.NEXT_PUBLIC_STOREFRONT_URL ?? "http://localhost:3000"
).replace(/\/$/, "");

export function formatMoney(
  amount: number,
  currency: SiteConfig["brand"]["currency"] = {
    code: "INR",
    symbol: "₹",
    locale: "en-IN",
  }
) {
  return `${currency.symbol}${amount.toLocaleString(currency.locale)}`;
}

export function toneBgClass(tone: Tone): string {
  switch (tone) {
    case "peach":
      return "bg-[var(--color-peach)]";
    case "blush":
      return "bg-[var(--color-blush)]";
    case "sage":
      return "bg-[var(--color-sage)]";
    case "butter":
      return "bg-[var(--color-butter)]";
    case "primary":
      return "bg-[var(--color-primary)] text-[var(--color-primary-foreground)]";
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/**
 * Resolves storefront-hosted relative assets (`/images/...`, `/uploads/...`)
 * against `NEXT_PUBLIC_STOREFRONT_URL` so previews load cleanly inside `admin-app`.
 */
export function safeImageSrc(src: string | undefined): string {
  if (!src) return `${STOREFRONT_PUBLIC_URL}/images/kaju-katli.jpg`;
  if (src.startsWith("https://") || src.startsWith("http://") || src.startsWith("data:")) {
    return src;
  }
  if (src.startsWith("/")) {
    return `${STOREFRONT_PUBLIC_URL}${src}`;
  }
  return `${STOREFRONT_PUBLIC_URL}/images/kaju-katli.jpg`;
}
