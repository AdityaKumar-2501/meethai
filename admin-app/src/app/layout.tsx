import type { Metadata } from "next";
import { Chicle, Fredoka, Plus_Jakarta_Sans, Titan_One } from "next/font/google";
import "./globals.css";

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

export const metadata: Metadata = {
  title: "Mithai & Co. — Admin Studio",
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${titanOne.variable} ${fredoka.variable} ${chicle.variable} ${jakarta.variable}`}>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
