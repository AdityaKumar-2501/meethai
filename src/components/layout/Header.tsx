"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { useStore } from "@/components/providers/StoreProvider";
import type { SiteConfig } from "@/lib/schemas";
import { cn } from "@/lib/utils";

function isNavItemActive(
  href: string,
  pathname: string | null,
  currentCategory: string | null
): boolean {
  if (!pathname) return false;
  if (href === "/") {
    return pathname === "/";
  }
  const [rawPath, rawQuery] = href.split("?");
  const targetParams = new URLSearchParams(rawQuery ?? "");
  const targetCategory = targetParams.get("category");

  if (targetCategory) {
    return pathname === rawPath && currentCategory === targetCategory;
  }
  if (rawPath === "/shop") {
    return pathname === "/shop" && !currentCategory;
  }
  if (rawPath === "/about") {
    return pathname.startsWith("/about");
  }
  return pathname === rawPath || pathname.startsWith(`${rawPath}/`);
}

function getUserInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function DesktopNavLinks({ navigation }: { navigation: SiteConfig["navigation"] }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentCategory = searchParams.get("category");

  return (
    <nav
      aria-label="Primary navigation"
      className="hidden md:flex items-center gap-7 lg:gap-8"
    >
      {navigation.map((item) => {
        const isActive = isNavItemActive(item.href, pathname, currentCategory);
        return (
          <Link
            key={`${item.href}-${item.label}`}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "relative text-[0.9rem] font-medium transition-colors hover:text-[var(--color-primary)] py-2 inline-flex items-center min-h-[44px] focus-visible:rounded-md",
              isActive
                ? "text-[var(--color-primary)] font-semibold"
                : "text-[var(--color-text)]/85"
            )}
          >
            {item.label}
            {isActive && (
              <motion.span
                layoutId="nav-underline"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-x-0 bottom-1.5 h-0.5 rounded-full bg-[var(--color-primary)]"
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

function DesktopNavFallback({ navigation }: { navigation: SiteConfig["navigation"] }) {
  return (
    <nav
      aria-label="Primary navigation"
      className="hidden md:flex items-center gap-7 lg:gap-8"
    >
      {navigation.map((item) => (
        <Link
          key={`${item.href}-${item.label}`}
          href={item.href}
          className="relative text-[0.9rem] font-medium transition-colors hover:text-[var(--color-primary)] py-2 inline-flex items-center min-h-[44px] text-[var(--color-text)]/85"
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export function Header() {
  const {
    site,
    cartCount,
    wishlist,
    user,
    authLoading,
    setSearchOpen,
    setWishlistOpen,
    setMobileMenuOpen,
  } = useStore();
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) return null;

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Announcement bar */}
      {site.announcement.enabled && (
        <div className="bg-[var(--color-primary)] text-[var(--color-primary-foreground)] text-xs font-medium py-2 px-4">
          <Link
            href={site.announcement.href}
            className="mx-auto max-w-7xl flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
          >
            <BrandIcon name="sparkle" className="w-3 h-3 shrink-0 opacity-90" />
            <span className="truncate">{site.announcement.text}</span>
            <BrandIcon name="sparkle" className="w-3 h-3 shrink-0 opacity-90" />
          </Link>
        </div>
      )}

      {/* Main sticky nav */}
      <div className="bg-[var(--color-background)]/92 backdrop-blur-md border-b border-[var(--color-border)]/70">
        <div className="mx-auto max-w-7xl h-16 px-2.5 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4">
          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
            className="md:hidden inline-flex items-center justify-center min-w-[40px] min-h-[44px] rounded-full text-[var(--color-primary)] hover:bg-[var(--color-surface-muted)] cursor-pointer transition-colors shrink-0"
          >
            <Menu className="w-5 h-5" strokeWidth={1.9} />
          </button>

          {/* Brand wordmark */}
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 sm:gap-2 text-[var(--color-primary)] hover:opacity-85 transition-opacity shrink-0 whitespace-nowrap"
          >
            <BrandIcon name={site.brand.logoIcon} className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
            <span className="font-display text-[1.15rem] sm:text-[1.45rem] font-bold tracking-tight leading-none">
              {site.brand.name}
            </span>
          </Link>

          {/* Desktop nav links */}
          <Suspense fallback={<DesktopNavFallback navigation={site.navigation} />}>
            <DesktopNavLinks navigation={site.navigation} />
          </Suspense>

          {/* Utility icons */}
          <div className="flex items-center gap-0 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className="inline-flex items-center justify-center min-w-[40px] sm:min-w-[44px] min-h-[44px] rounded-full text-[var(--color-primary)] hover:bg-[var(--color-surface-muted)] cursor-pointer transition-colors"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.9} />
            </button>

            <button
              type="button"
              onClick={() => setWishlistOpen(true)}
              aria-label="Open wishlist"
              className="relative hidden sm:inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full text-[var(--color-primary)] hover:bg-[var(--color-surface-muted)] cursor-pointer transition-colors"
            >
              <Heart
                className={cn("w-[18px] h-[18px]", wishlist.length > 0 && "fill-[var(--color-danger)] text-[var(--color-danger)]")}
                strokeWidth={1.9}
              />
              {wishlist.length > 0 && (
                <span className="sr-only">{wishlist.length} saved items</span>
              )}
            </button>

            {authLoading ? (
              <span
                aria-hidden="true"
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full"
              >
                <span className="w-7 h-7 rounded-full bg-[var(--color-surface-muted)] animate-pulse" />
              </span>
            ) : user ? (
              <Link
                href="/account"
                aria-label={`Account for ${user.name}`}
                title={user.name}
                className={cn(
                  "inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full hover:bg-[var(--color-surface-muted)] transition-colors",
                  pathname?.startsWith("/account") && "bg-[var(--color-surface-muted)]"
                )}
              >
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[var(--color-primary)] text-[var(--color-primary-foreground)] text-xs font-bold tracking-wide">
                  {getUserInitials(user.name)}
                </span>
              </Link>
            ) : (
              <Link
                href="/login"
                aria-label="Sign in"
                title="Sign in"
                className={cn(
                  "inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full text-[var(--color-primary)] hover:bg-[var(--color-surface-muted)] transition-colors",
                  (pathname === "/login" || pathname === "/signup") &&
                    "bg-[var(--color-surface-muted)]"
                )}
              >
                <User className="w-[18px] h-[18px]" strokeWidth={1.9} />
              </Link>
            )}

            <Link
              href="/bag"
              aria-label={`Shopping bag with ${cartCount} items`}
              className="inline-flex items-center gap-1 sm:gap-1.5 min-h-[44px] px-2 sm:px-2.5 py-2 rounded-full text-[var(--color-primary)] hover:bg-[var(--color-surface-muted)] transition-colors"
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.9} />
              <span className="hidden sm:inline text-sm font-semibold">Bag</span>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.65, opacity: 0.5 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.65, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 450, damping: 22 }}
                  className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full bg-[var(--color-butter)] text-[var(--color-primary)] text-[11px] font-bold leading-none"
                >
                  {cartCount}
                </motion.span>
              </AnimatePresence>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
