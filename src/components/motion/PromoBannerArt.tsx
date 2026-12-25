"use client";

import { useEffect, useRef } from "react";

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Spark {
  angle: number;
  radiusFrac: number;
  speed: number;
  phase: number;
  size: number;
}

/**
 * Seeded algorithmic golden rangoli & harmonic orbit canvas rendered
 * softly inside the royal plum Gift Hamper banner.
 */
export function PromoBannerArt() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const rng = mulberry32(0x4a4f59);

    const sparks: Spark[] = Array.from({ length: 18 }, () => ({
      angle: rng() * Math.PI * 2,
      radiusFrac: 0.24 + rng() * 0.56,
      speed: (rng() * 0.08 + 0.03) * (rng() > 0.5 ? 1 : -1),
      phase: rng() * Math.PI * 2,
      size: 1.2 + rng() * 2.1,
    }));

    let width = 0;
    let height = 0;
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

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

    const drawFrame = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      const cx = width * 0.88;
      const cy = height * 0.52;
      const maxR = Math.min(width, height) * 0.85;

      ctx.save();
      ctx.translate(cx, cy);

      // Slowly rotating 12-petal harmonic rangoli arcs
      const petals = 12;
      for (let ring = 0; ring < 3; ring++) {
        const r = maxR * (0.38 + ring * 0.22);
        const rot = t * (0.045 - ring * 0.014) * (ring % 2 === 0 ? 1 : -1);

        ctx.save();
        ctx.rotate(rot);
        ctx.strokeStyle =
          ring === 0
            ? "rgba(248, 230, 168, 0.20)"
            : ring === 1
              ? "rgba(248, 230, 168, 0.13)"
              : "rgba(241, 210, 212, 0.10)";
        ctx.lineWidth = ring === 0 ? 1.15 : 0.85;

        ctx.beginPath();
        for (let i = 0; i <= 180; i++) {
          const theta = (i / 180) * Math.PI * 2;
          const wave = Math.sin(theta * petals + t * 0.45) * (maxR * 0.042);
          const pr = r + wave;
          const x = Math.cos(theta) * pr;
          const y = Math.sin(theta) * pr;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();

        // Subtle diamond intersection beads on inner two rings
        if (ring < 2) {
          ctx.fillStyle = "rgba(248, 230, 168, 0.24)";
          for (let p = 0; p < petals; p++) {
            const a = (p / petals) * Math.PI * 2;
            const br = r + Math.sin(a * petals + t * 0.45) * (maxR * 0.042);
            const bx = Math.cos(a) * br;
            const by = Math.sin(a) * br;
            ctx.beginPath();
            ctx.arc(bx, by, ring === 0 ? 1.9 : 1.3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // Orbiting golden varq sparks
      for (const s of sparks) {
        const a = s.angle + t * s.speed;
        const r = maxR * s.radiusFrac;
        const breathe = 0.5 + 0.5 * Math.sin(t * 1.4 + s.phase);
        const sx = Math.cos(a) * r;
        const sy = Math.sin(a) * r;
        ctx.fillStyle = `rgba(248, 230, 168, ${(0.12 + breathe * 0.34).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.size * (0.85 + breathe * 0.35), 0, Math.PI * 2);
        ctx.fill();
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
      drawFrame(elapsed);
      rafId = window.requestAnimationFrame(tick);
    };

    const start = () => {
      resize();
      if (reduced.matches) {
        drawFrame(0.6);
        return;
      }
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(rafId);
      } else if (!reduced.matches) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onResize = () => {
      resize();
      if (reduced.matches) drawFrame(0.6);
    };

    start();
    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
