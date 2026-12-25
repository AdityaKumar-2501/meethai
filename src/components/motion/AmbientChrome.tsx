"use client";

import { usePathname } from "next/navigation";
import { JaaliAmbientCanvas } from "./JaaliAmbientCanvas";
import { ScrollProgress } from "./ScrollProgress";

/**
 * Ambient luxury chrome shown across storefront pages only,
 * keeping the Admin Studio crisp and distraction-free.
 */
export function AmbientChrome() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  return (
    <>
      <ScrollProgress />
      <JaaliAmbientCanvas />
    </>
  );
}
