import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { BrandIcon } from "@/components/ui/BrandIcon";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-20 sm:py-28 text-center">
      <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[var(--color-butter)] text-[var(--color-primary)] mb-6">
        <BrandIcon name="flower" className="w-7 h-7" />
      </div>
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">
        Page Not Found
      </p>
      <h1 className="mt-2 font-display text-4xl sm:text-5xl font-bold text-[var(--color-primary)]">
        This Box Is Empty
      </h1>
      <p className="mt-3 text-sm sm:text-base text-[var(--color-text-muted)] max-w-md mx-auto leading-relaxed">
        This page might have moved or never existed. Head back to the shop to explore fresh mithai, namkeen, and gift hampers.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link href="/shop" className="btn-primary">
          Browse shop
          <ArrowRight className="w-4 h-4" />
        </Link>
        <Link href="/" className="btn-outline">
          <ArrowLeft className="w-4 h-4" />
          Back home
        </Link>
      </div>
    </div>
  );
}
