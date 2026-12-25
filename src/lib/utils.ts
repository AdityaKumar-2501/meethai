import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { SiteConfig, Tone } from "./schemas";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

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

export function safeImageSrc(src: string | undefined): string {
  if (!src) return "/images/kaju-katli.jpg";
  if (
    src.startsWith("/") ||
    src.startsWith("https://") ||
    src.startsWith("http://") ||
    src.startsWith("data:image/")
  ) {
    return src;
  }
  return "/images/kaju-katli.jpg";
}
