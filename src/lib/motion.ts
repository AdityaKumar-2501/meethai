import type { Transition, Variants } from "framer-motion";

/**
 * Editorial luxury motion language inspired by unwrapping a heavy
 * satin-ribbon mithai box — calm, weighted, tactile curves.
 */
export const SILK_EASE = [0.22, 1, 0.36, 1] as const;

export const CURTAIN_EASE = [0.72, 0, 0.24, 1] as const;

export const TACTILE_SPRING: Transition = {
  type: "spring",
  stiffness: 360,
  damping: 30,
  mass: 0.8,
};

export const SOFT_VIEWPORT = {
  once: true,
  amount: 0.14,
} as const;

export const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay, ease: SILK_EASE },
  }),
};
