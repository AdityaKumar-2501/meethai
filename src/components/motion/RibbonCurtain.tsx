"use client";

import { motion } from "framer-motion";
import { CURTAIN_EASE } from "@/lib/motion";

interface RibbonCurtainProps {
  tintColor?: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Tactile satin-ribbon unwrapping reveal.
 * Two softly tinted silk panels part outward from a central seam with a
 * gold-stamped plum wax seal whenever a visitor opens a product detail page.
 */
export function RibbonCurtain({
  tintColor = "var(--color-blush)",
  children,
  className,
}: RibbonCurtainProps) {
  return (
    <div
      className={
        className ? `relative overflow-hidden ${className}` : "relative overflow-hidden"
      }
    >
      <motion.div
        initial={{ scale: 1.06 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.95, ease: CURTAIN_EASE }}
        className="h-full w-full"
      >
        {children}
      </motion.div>

      <motion.div
        aria-hidden="true"
        initial={{ x: "0%" }}
        animate={{ x: "-102%" }}
        transition={{ duration: 0.86, delay: 0.12, ease: CURTAIN_EASE }}
        style={{ backgroundColor: tintColor }}
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[50.5%] border-r-[5px] border-[var(--color-butter)]/85 shadow-[inset_-18px_0_32px_rgba(87,37,56,0.09)]"
      />
      <motion.div
        aria-hidden="true"
        initial={{ x: "0%" }}
        animate={{ x: "102%" }}
        transition={{ duration: 0.86, delay: 0.12, ease: CURTAIN_EASE }}
        style={{ backgroundColor: tintColor }}
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-[50.5%] border-l-[5px] border-[var(--color-butter)]/85 shadow-[inset_18px_0_32px_rgba(87,37,56,0.09)]"
      />
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 1, scale: 1 }}
        animate={{ opacity: 0, scale: 0.65 }}
        transition={{ duration: 0.4, delay: 0.08 }}
        className="pointer-events-none absolute top-1/2 left-1/2 z-20 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[var(--color-butter)]/80 bg-[var(--color-primary)] text-sm text-[var(--color-butter)] shadow-lg"
      >
        ✦
      </motion.div>
    </div>
  );
}
