import type { Metadata } from "next";
import { Chicle, Fredoka, Plus_Jakarta_Sans, Titan_One } from "next/font/google";
import { MotionConfig } from "framer-motion";
import "./globals.css";
import { getStoreRepository } from "@/lib/repositories";
import { StoreProvider } from "@/components/providers/StoreProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat";
import { StoreOverlays } from "@/components/store/StoreOverlays";
import { AmbientChrome } from "@/components/motion/AmbientChrome";

const titanOne = Titan_One({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-promo",
  display: "swap",
});

const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-friendly",
  display: "swap",
});

const chicle = Chicle({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-sweet",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getStoreRepository().getSiteConfig();
  return {
    title: `${site.brand.name} — ${site.hero.titleLead} ${site.hero.titleItalic}`,
    description: site.hero.subtitle,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const repo = getStoreRepository();
  const [site, theme, categories, products] = await Promise.all([
    repo.getSiteConfig(),
    repo.getTheme(),
    repo.listCategories(),
    repo.listProducts({ includeInactive: false }),
  ]);

  const themeVars = {
    "--theme-background": theme.colors.background,
    "--theme-surface": theme.colors.surface,
    "--theme-surface-muted": theme.colors.surfaceMuted,
    "--theme-primary": theme.colors.primary,
    "--theme-primary-hover": theme.colors.primaryHover,
    "--theme-primary-foreground": theme.colors.primaryForeground,
    "--theme-text": theme.colors.text,
    "--theme-text-muted": theme.colors.textMuted,
    "--theme-border": theme.colors.border,
    "--theme-blush": theme.colors.blush,
    "--theme-peach": theme.colors.peach,
    "--theme-butter": theme.colors.butter,
    "--theme-sage": theme.colors.sage,
    "--theme-danger": theme.colors.danger,
    "--theme-radius-card": theme.radii.card,
    "--theme-radius-banner": theme.radii.banner,
    "--theme-radius-pill": theme.radii.pill,
  } as React.CSSProperties;

  return (
    <html
      lang="en"
      className={`${titanOne.variable} ${fredoka.variable} ${chicle.variable} ${jakarta.variable}`}
      style={themeVars}
    >
      <body className="min-h-screen flex flex-col grain-surface">
        <MotionConfig reducedMotion="user">
          <StoreProvider site={site} categories={categories} products={products}>
            <AmbientChrome />
            <Header />
            <main className="flex-1 pb-20 md:pb-0">{children}</main>
            <Footer />
            <MobileBottomNav />
            <WhatsAppFloat />
            <StoreOverlays />
          </StoreProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
