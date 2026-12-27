"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Clock,
  Heart,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { useStore } from "@/components/providers/StoreProvider";
import { buildGeneralWhatsAppQueryUrl } from "@/lib/whatsapp";
import { formatMoney } from "@/lib/utils";
import { SILK_EASE, SOFT_VIEWPORT } from "@/lib/motion";

export function Footer() {
  const { site } = useStore();
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) return null;

  return (
    <footer className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 pb-24 md:pt-14 md:pb-12">
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={SOFT_VIEWPORT}
        transition={{ duration: 0.68, ease: SILK_EASE }}
        className="overflow-hidden rounded-[26px] sm:rounded-[32px] border border-[var(--color-border)] bg-[var(--color-blush)]/78 px-6 py-10 sm:px-11 sm:py-14 lg:px-14 lg:py-16 shadow-[0_18px_50px_-28px_rgba(87,37,56,0.2)]"
      >
        {/* Top CTA Band */}
        <div className="flex flex-col justify-between gap-7 border-b border-[var(--color-primary)]/14 pb-10 sm:pb-12 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <p className="inline-flex flex-wrap items-center gap-2 text-[11px] font-bold tracking-[0.18em] text-[var(--color-primary)] uppercase">
              <span aria-hidden="true">✦</span>
              <span>Small Batch · Crafted Fresh</span>
            </p>
            <h2 className="mt-3.5 font-promo text-[clamp(2rem,4.4vw,3.1rem)] font-normal leading-[1.08] text-[var(--color-primary)]">
              Ready to share a little{" "}
              <span className="font-sweet text-[1.15em] font-normal">sweetness?</span>
            </h2>
            <p className="mt-3.5 max-w-lg text-sm sm:text-[15px] leading-relaxed text-[var(--color-primary)]/75">
              {site.brand.tagline} Handcrafted sweets, crisp chai-time namkeen, and ribbon-tied hampers dispatched fresh to your door.
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 lg:items-end">
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <Link href="/shop" className="btn-primary !px-6 !py-3 min-h-[46px]">
                <span>Shop sweets</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <Link
                href="/shop?category=gift-hampers"
                className="btn-outline !bg-white/90 !px-5 !py-3 min-h-[46px]"
              >
                Explore hampers
              </Link>
            </div>
            <p className="text-xs font-medium text-[var(--color-primary)]/70">
              Free shipping over{" "}
              {formatMoney(site.shipping.freeShippingThreshold, site.brand.currency)} · Dispatches in{" "}
              {site.shipping.estimatedDays}
            </p>
          </div>
        </div>

        {/* 4-Column Editorial Info Grid */}
        <div className="grid gap-9 py-10 sm:grid-cols-2 lg:grid-cols-[1.45fr_0.9fr_1fr_1.15fr] lg:py-12">
          {/* Column 1: Brand + Social Circles */}
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-[var(--color-primary)]"
            >
              <BrandIcon name={site.brand.logoIcon} className="w-5 h-5" />
              <span className="font-display text-2xl font-bold tracking-tight">
                {site.brand.name}
              </span>
            </Link>
            <p className="mt-3.5 max-w-xs text-sm leading-relaxed text-[var(--color-primary)]/75">
              Made in small batches with pure desi ghee, whole roasted nuts, and recipes meant for celebrating everyday moments.
            </p>
            <div className="mt-5 flex items-center gap-2.5">
              <a
                href={buildGeneralWhatsAppQueryUrl(site)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat on WhatsApp"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-primary)]/18 bg-white text-[#1f7a4d] transition hover:-translate-y-0.5 hover:bg-[#1f7a4d] hover:text-white"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              <a
                href={site.brand.socialUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow on Instagram"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-primary)]/18 bg-white text-[var(--color-primary)] transition hover:-translate-y-0.5 hover:bg-[var(--color-primary)] hover:text-white"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href={`mailto:${site.brand.email}`}
                aria-label="Email us"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-primary)]/18 bg-white text-[var(--color-primary)] transition hover:-translate-y-0.5 hover:bg-[var(--color-primary)] hover:text-white"
              >
                <Mail className="h-4 w-4" />
              </a>
              <a
                href={`tel:${site.brand.phone.replace(/\s+/g, "")}`}
                aria-label="Call us"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-primary)]/18 bg-white text-[var(--color-primary)] transition hover:-translate-y-0.5 hover:bg-[var(--color-primary)] hover:text-white"
              >
                <Phone className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Column 2: Explore */}
          <div>
            <h3 className="text-[11px] font-bold tracking-[0.16em] text-[var(--color-primary)] uppercase">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[var(--color-primary)]/80">
              <li>
                <Link href="/" className="transition hover:text-[var(--color-primary)] hover:underline underline-offset-4">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/shop" className="transition hover:text-[var(--color-primary)] hover:underline underline-offset-4">
                  All collections
                </Link>
              </li>
              <li>
                <Link href="/#unwrap" className="transition hover:text-[var(--color-primary)] hover:underline underline-offset-4">
                  Inside the box
                </Link>
              </li>
              <li>
                <Link href="/#reviews" className="transition hover:text-[var(--color-primary)] hover:underline underline-offset-4">
                  Customer reviews
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition hover:text-[var(--color-primary)] hover:underline underline-offset-4">
                  Our story
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Account & Store */}
          <div>
            <h3 className="text-[11px] font-bold tracking-[0.16em] text-[var(--color-primary)] uppercase">
              Good to know
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[var(--color-primary)]/80">
              <li>
                <Link href="/account" className="transition hover:text-[var(--color-primary)] hover:underline underline-offset-4">
                  My account
                </Link>
              </li>
              <li>
                <Link href="/bag" className="transition hover:text-[var(--color-primary)] hover:underline underline-offset-4">
                  Shopping bag
                </Link>
              </li>
              <li>
                <Link href="/about#shipping" className="transition hover:text-[var(--color-primary)] hover:underline underline-offset-4">
                  Shipping &amp; freshness
                </Link>
              </li>
              <li className="pt-1">
                <Link
                  href="/account#orders"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-[var(--color-primary)]/14 px-3 py-1 text-[11px] font-bold text-[var(--color-primary)] hover:bg-white transition"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-primary)]" />
                  Track your order
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Get in touch */}
          <div>
            <h3 className="text-[11px] font-bold tracking-[0.16em] text-[var(--color-primary)] uppercase">
              Get in touch
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[var(--color-primary)]/80">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" />
                <span>{site.brand.phone}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" />
                <span>{site.brand.location}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" />
                <span>Mon–Sun · 9 AM – 8 PM IST</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom signature bar */}
        <div className="flex flex-col items-start justify-between gap-3 border-t border-[var(--color-primary)]/14 pt-6 text-xs text-[var(--color-primary)]/75 sm:flex-row sm:items-center">
          <p className="inline-flex flex-wrap items-center gap-1.5 text-[13px] font-semibold text-[var(--color-primary)]">
            <span>Handcrafted with</span>
            <Heart
              aria-hidden="true"
              className="h-3.5 w-3.5 fill-[var(--color-primary)] text-[var(--color-primary)]"
            />
            <span>by</span>
            <span className="font-sweet text-[21px] font-normal tracking-wide">
              {site.brand.name}
            </span>
          </p>
          <p>{site.brand.copyright}</p>
        </div>
      </motion.div>
    </footer>
  );
}
