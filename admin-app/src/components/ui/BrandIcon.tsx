import React from "react";

export type BrandIconName = "flower" | "sparkle" | "diamond";

/**
 * Clean geometric brand emblems matching the Mithai & Co. design system.
 * Uses crisp SVG geometry (no emojis) so every icon stays razor-sharp at any scale.
 */
export function BrandIcon({
  name,
  className = "w-4 h-4",
}: {
  name: BrandIconName;
  className?: string;
}) {
  if (name === "sparkle") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className={className}
      >
        <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
      </svg>
    );
  }

  if (name === "diamond") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
        className={className}
      >
        <path d="M12 3L21 12L12 21L3 12L12 3Z" />
      </svg>
    );
  }

  // Five-petal artisanal lotus/blossom mark
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <circle cx="12" cy="6.2" r="3.4" />
      <circle cx="17.5" cy="10.2" r="3.4" />
      <circle cx="15.4" cy="16.7" r="3.4" />
      <circle cx="8.6" cy="16.7" r="3.4" />
      <circle cx="6.5" cy="10.2" r="3.4" />
      <circle cx="12" cy="12" r="2.2" fill="var(--theme-background)" />
    </svg>
  );
}
