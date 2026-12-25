"use client";

import { useEffect, useRef } from "react";

export type PromiseMotif = "ripples" | "starburst" | "lattice";

/**
 * Bespoke generative geometric canvas motif nested delicately in the corner
 * of each "Why Choose Us" card, breathing softly in sync with user presence.
 */
export function PromiseCardArt({
  motif,
  hovered = false,
}: {
  motif: PromiseMotif;
  hovered?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hoveredRef = useRef(hovered);
  hoveredRef.current = hovered;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let hoverMix = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (t: number, h: number) => {
      ctx.clearRect(0, 0, width, height);
      const baseAlpha = 0.08 + h * 0.1;
      const cx = width * 0.9;
      const cy = height * 0.88;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = `rgba(87, 37, 56, ${baseAlpha.toFixed(3)})`;
      ctx.lineWidth = 1;

      if (motif === "ripples") {
        // Concentric botanical lotus ripples blooming outward
        for (let i = 0; i < 4; i++) {
          const cycle = ((t * (0.28 + h * 0.18) + i * 0.25) % 1);
          const r = 16 + cycle * 95;
          const alpha = (1 - cycle) * (0.14 + h * 0.12);
          ctx.strokeStyle = `rgba(87, 37, 56, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          for (let s = 0; s <= 90; s++) {
            const a = (s / 90) * Math.PI * 2;
            const rr = r + Math.sin(a * 6 + t * 0.6) * 4.5;
            const x = Math.cos(a) * rr;
            const y = Math.sin(a) * rr;
            if (s === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.stroke();
        }
      } else if (motif === "starburst") {
        // Slowly rotating 8-fold khatam gold-spice starburst
        const rot = t * (0.12 + h * 0.2);
        ctx.rotate(rot);
        for (let layer = 0; layer < 2; layer++) {
          const rOuter = 54 + layer * 30;
          const rInner = rOuter * 0.52;
          ctx.save();
          ctx.rotate(layer * (Math.PI / 8));
          ctx.beginPath();
          for (let i = 0; i <= 16; i++) {
            const a = (i / 16) * Math.PI * 2;
            const r = i % 2 === 0 ? rOuter : rInner;
            const x = Math.cos(a) * r;
            const y = Math.sin(a) * r;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = `rgba(196, 122, 52, ${(0.18 + h * 0.2).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(0, 0, 3.2 + h * 1.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Undulating braided silk diamond ribbon lattice
        const spacing = 26;
        for (let row = -3; row <= 1; row++) {
          for (let col = -5; col <= 1; col++) {
            const wave = Math.sin(t * 1.2 + col * 0.7 + row * 0.6) * (1.8 + h * 1.4);
            const dx = col * spacing + (row % 2 === 0 ? 0 : spacing / 2);
            const dy = row * spacing * 0.8 + wave;
            ctx.beginPath();
            ctx.moveTo(dx, dy - 10);
            ctx.lineTo(dx + 10, dy);
            ctx.lineTo(dx, dy + 10);
            ctx.lineTo(dx - 10, dy);
            ctx.closePath();
            ctx.stroke();
          }
        }
      }

      ctx.restore();
    };

    const tick = (now: number) => {
      if (document.hidden) {
        lastTime = now;
        return;
      }
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;
      const target = hoveredRef.current ? 1 : 0;
      hoverMix += (target - hoverMix) * Math.min(1, dt * 8);
      drawFrame(elapsed, hoverMix);
      rafId = window.requestAnimationFrame(tick);
    };

    resize();
    if (reduced.matches) {
      drawFrame(0.35, 0);
    } else {
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }

    const onVisibility = () => {
      if (document.hidden) window.cancelAnimationFrame(rafId);
      else if (!reduced.matches) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onResize = () => {
      resize();
      if (reduced.matches) drawFrame(0.35, 0);
    };

    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [motif]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
