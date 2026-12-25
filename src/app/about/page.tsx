import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getStoreRepository } from "@/lib/repositories";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { formatMoney, safeImageSrc, toneBgClass } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const site = await getStoreRepository().getSiteConfig();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-7 pb-14 space-y-12">
      <section className="rounded-[var(--radius-banner)] bg-[var(--color-blush)] grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        <div className="lg:col-span-7 p-8 sm:p-12 lg:p-14 flex flex-col justify-center">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary)]">
            <BrandIcon name="sparkle" className="w-3 h-3" />
            {site.aboutPage.eyebrow}
          </span>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold text-[var(--color-primary)] leading-[1.08]">
            {site.aboutPage.title}
          </h1>
          <p className="mt-4 text-base text-[var(--color-primary)]/80 max-w-xl leading-relaxed">
            {site.aboutPage.subtitle}
          </p>
        </div>
        <div className="lg:col-span-5 min-h-[260px]">
          <img
            src={safeImageSrc(site.hero.image)}
            alt={site.hero.imageAlt}
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        {site.aboutPage.stats.map((stat, i) => {
          const tones = ["sage", "butter", "peach"] as const;
          return (
            <div
              key={stat.label}
              className={`rounded-[var(--radius-card)] p-7 ${toneBgClass(tones[i % 3])}`}
            >
              <p className="font-display text-4xl font-bold text-[var(--color-primary)]">
                {stat.value}
              </p>
              <p className="mt-1 text-sm font-medium text-[var(--color-primary)]/80">
                {stat.label}
              </p>
            </div>
          );
        })}
      </section>

      <section className="max-w-3xl space-y-4">
        {site.aboutPage.paragraphs.map((p, i) => (
          <p
            key={i}
            className="text-base sm:text-lg text-[var(--color-text-muted)] leading-relaxed"
          >
            {p}
          </p>
        ))}
      </section>

      <section
        id="shipping"
        className="rounded-[var(--radius-card)] bg-[var(--color-surface)] border border-[var(--color-border)] p-7 sm:p-9 max-w-3xl"
      >
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--color-primary)]">
          Shipping &amp; freshness
        </h2>
        <p className="mt-2.5 text-sm sm:text-base text-[var(--color-text-muted)] leading-relaxed">
          Orders over{" "}
          <span className="font-bold text-[var(--color-primary)]">
            {formatMoney(site.shipping.freeShippingThreshold, site.brand.currency)}
          </span>{" "}
          ship free. Below that, flat shipping is{" "}
          <span className="font-bold text-[var(--color-primary)]">
            {formatMoney(site.shipping.flatRate, site.brand.currency)}
          </span>
          . Most boxes dispatch in {site.shipping.estimatedDays}.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/shop" className="btn-primary">
            Shop the collection
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href="/account" className="btn-outline">
            Track your order
          </Link>
        </div>
      </section>
    </div>
  );
}
