"use client";

import { motion } from "framer-motion";
import { SILK_EASE } from "@/lib/motion";

interface RevealTextProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

/**
 * Editorial mask-reveal line animation with generous vertical padding
 * so display serif descenders (g, y, p, f) are never clipped.
 */
export function RevealText({ children, delay = 0, className }: RevealTextProps) {
  return (
    <span className="block overflow-hidden pt-[0.08em] pb-[0.26em] -mb-[0.18em]">
      <motion.span
        className={className ? `block ${className}` : "block"}
        initial={{ y: "110%", opacity: 0.001 }}
        animate={{ y: "0%", opacity: 1 }}
        transition={{ duration: 0.85, delay, ease: SILK_EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}
