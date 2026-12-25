"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ShoppingBag, Store, User } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { cn } from "@/lib/utils";

/**
 * Thumb-friendly native-style mobile bottom tab bar (`< md` only).
 * Hidden on `/admin` and `/products/*` (which provides a sticky Add-to-Cart bar)
 * and `/checkout` so primary actions always remain unobstructed.
 */
export function MobileBottomNav() {
  const pathname = usePathname();
  const { cartCount, user } = useStore();

  if (
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/products/") ||
    pathname === "/checkout"
  ) {
    return null;
  }

  const tabs = [
    { href: "/", label: "Home", icon: Home, active: pathname === "/" },
    {
      href: "/shop",
      label: "Shop",
      icon: Store,
      active: pathname?.startsWith("/shop"),
    },
    {
      href: "/bag",
      label: "Bag",
      icon: ShoppingBag,
      active: pathname === "/bag",
      badge: cartCount,
    },
    {
      href: user ? "/account" : "/login",
      label: user ? "Account" : "Sign in",
      icon: User,
      active:
        pathname?.startsWith("/account") ||
        pathname === "/login" ||
        pathname === "/signup",
    },
  ];

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--color-border)] bg-[var(--color-background)]/96 backdrop-blur-md pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-14px_rgba(87,37,56,0.22)]"
    >
      <div className="grid grid-cols-4 h-16">
        {tabs.map(({ href, label, icon: Icon, active, badge }) => (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors min-h-[44px]",
              active
                ? "text-[var(--color-primary)] font-bold"
                : "text-[var(--color-text-muted)]"
            )}
          >
            {active && (
              <span
                aria-hidden="true"
                className="absolute top-0 inset-x-5 h-0.5 rounded-full bg-[var(--color-primary)]"
              />
            )}
            <span className="relative">
              <Icon className="w-[20px] h-[20px]" strokeWidth={active ? 2.2 : 1.8} />
              {typeof badge === "number" && badge > 0 && (
                <span className="absolute -top-1.5 -right-2.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--color-butter)] text-[var(--color-primary)] text-[10px] font-bold leading-none shadow-xs">
                  {badge > 99 ? "99+" : badge}
                </span>
              )}
            </span>
            <span>{label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
