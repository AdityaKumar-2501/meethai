"use client";

import { useEffect, useRef } from "react";

/**
 * Gilded Jaali — Seeded ambient brass filigree (jaali) and rising edible
 * gold-leaf (varq) dust system for Mithai & Co.
 *
 * Palette:
 *   Warm Cream (ground) : #fff8ee (transparent canvas reveals body ground)
 *   Antique Brass       : #c47a34 (196, 122, 52)
 *   Royal Plum          : #572538 (87, 37, 56)
 *   Butter Gold         : #f8e6a8 (248, 230, 168)
 */

const BRASS = "196, 122, 52";
const PLUM = "87, 37, 56";
const GOLD = "248, 230, 168";

const MASTER_SEED = 0x4d495448; // "MITH"
const CONTENT_MAX_WIDTH = 1280;
const MAX_DPR = 2;
const DESKTOP_MOTE_COUNT = 22; // Bounded calmly inside 18–26 range
const COMPACT_MOTE_COUNT = 12;

interface VarqMote {
  side: "left" | "right";
  edgeRatio: number; // 0..1 across that side's margin lane
  y: number; // normalized 0..1 vertically
  vy: number; // upward drift speed in px/sec
  size: number;
  baseAlpha: number;
  freqX: number;
  freqX2: number;
  ampX: number;
  phaseX: number;
  phaseX2: number;
  pulseFreq: number;
  pulsePhase: number;
  angle: number;
  spin: number;
  kind: "leaf" | "speck" | "diamond";
  tone: "brass" | "gold" | "plum";
}

/** Deterministic seeded PRNG (mulberry32). */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getMarginMetrics(width: number) {
  const rawMargin = Math.max(0, (width - CONTENT_MAX_WIDTH) * 0.5);
  const isWide = rawMargin >= 56;
  // On wide viewports, stay strictly outside the 1280px central storefront column.
  // On narrower viewports, hug only a razor-thin peripheral frame edge.
  const marginWidth = isWide
    ? Math.max(56, rawMargin - 10)
    : Math.max(18, Math.min(44, width * 0.065));
  return { rawMargin, marginWidth, isWide };
}

/** Draws an 8-pointed interlocking square star (rub el hizb / jaali khatam). */
function strokeOctagram(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  rotation: number,
) {
  for (let s = 0; s < 2; s++) {
    const a0 = rotation + (s * Math.PI) / 4;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = a0 + (i * Math.PI) / 2;
      const x = cx + Math.cos(a) * radius;
      const y = cy + Math.sin(a) * radius;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
  }
}

/** Draws a tiny rotated diamond lozenge. */
function pathDiamond(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  angle: number,
) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  ctx.beginPath();
  ctx.moveTo(x + cos * rx, y + sin * rx);
  ctx.lineTo(x - sin * ry, y + cos * ry);
  ctx.lineTo(x - cos * rx, y - sin * rx);
  ctx.lineTo(x + sin * ry, y - cos * ry);
  ctx.closePath();
}

/**
 * Renders one concentric octagonal/diamond brass filigree jaali mandala.
 * All opacity stays whisper-light inside 0.03–0.08.
 */
function drawJaaliRosette(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  rng: () => number,
  opacityScale: number,
) {
  const sectors = 8;
  const step = (Math.PI * 2) / sectors;
  const baseRot = rng() > 0.5 ? 0 : Math.PI / 8;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // 1. Concentric compass circles at harmonious radial proportions
  const ringRatios = [0.22, 0.38, 0.56, 0.72, 0.87, 0.96, 1.0];
  ringRatios.forEach((ratio, idx) => {
    const r = radius * ratio;
    const isAccent = idx === 2 || idx === 5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = isAccent
      ? `rgba(${PLUM}, ${(0.042 * opacityScale).toFixed(4)})`
      : `rgba(${BRASS}, ${((0.052 + (idx % 2) * 0.012) * opacityScale).toFixed(4)})`;
    ctx.lineWidth = isAccent ? 0.65 : idx === 6 ? 0.9 : 0.75;
    ctx.stroke();
  });

  // 2. Nested octagonal-diamond khatam stars
  const starRadii = [0.36, 0.68, 0.94];
  starRadii.forEach((ratio, idx) => {
    ctx.strokeStyle =
      idx === 1
        ? `rgba(${PLUM}, ${(0.044 * opacityScale).toFixed(4)})`
        : `rgba(${BRASS}, ${(0.064 * opacityScale).toFixed(4)})`;
    ctx.lineWidth = idx === 2 ? 0.85 : 0.65;
    strokeOctagram(ctx, cx, cy, radius * ratio, baseRot + idx * (Math.PI / 8));
  });

  // 3. Radial filigree spokes & cusped ogive diamond arches (16-fold delicate weave)
  const fineStep = step / 2;
  ctx.strokeStyle = `rgba(${BRASS}, ${(0.048 * opacityScale).toFixed(4)})`;
  ctx.lineWidth = 0.6;
  for (let i = 0; i < sectors * 2; i++) {
    const a = baseRot + i * fineStep;
    const innerR = i % 2 === 0 ? radius * 0.22 : radius * 0.38;
    const outerR = i % 2 === 0 ? radius * 0.96 : radius * 0.87;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * innerR, cy + Math.sin(a) * innerR);
    ctx.lineTo(cx + Math.cos(a) * outerR, cy + Math.sin(a) * outerR);
    ctx.stroke();
  }

  // Cusped brass lattice petals between 0.38R -> 0.72R and 0.56R -> 0.96R
  const archLayers = [
    { r0: 0.38, rPeak: 0.69, spread: step * 0.44, alpha: 0.062, color: BRASS },
    { r0: 0.56, rPeak: 0.95, spread: step * 0.38, alpha: 0.052, color: BRASS },
    { r0: 0.72, rPeak: 0.99, spread: step * 0.22, alpha: 0.038, color: PLUM },
  ];

  for (const layer of archLayers) {
    ctx.strokeStyle = `rgba(${layer.color}, ${(layer.alpha * opacityScale).toFixed(4)})`;
    ctx.lineWidth = 0.7;
    for (let i = 0; i < sectors; i++) {
      const mid = baseRot + i * step;
      const aL = mid - layer.spread;
      const aR = mid + layer.spread;
      const rMid = (layer.r0 + layer.rPeak) * 0.52;

      const x0 = cx + Math.cos(aL) * radius * layer.r0;
      const y0 = cy + Math.sin(aL) * radius * layer.r0;
      const x1 = cx + Math.cos(aR) * radius * layer.r0;
      const y1 = cy + Math.sin(aR) * radius * layer.r0;
      const xp = cx + Math.cos(mid) * radius * layer.rPeak;
      const yp = cy + Math.sin(mid) * radius * layer.rPeak;
      const cxL = cx + Math.cos(mid - layer.spread * 0.55) * radius * rMid;
      const cyL = cy + Math.sin(mid - layer.spread * 0.55) * radius * rMid;
      const cxR = cx + Math.cos(mid + layer.spread * 0.55) * radius * rMid;
      const cyR = cy + Math.sin(mid + layer.spread * 0.55) * radius * rMid;

      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cxL, cyL, xp, yp);
      ctx.quadraticCurveTo(cxR, cyR, x1, y1);
      ctx.stroke();
    }
  }

  // 4. Engraved dotted orbit & diamond lattice nodes
  const dotCount = 32;
  const dotRadius = radius * (rng() > 0.5 ? 0.8 : 0.785);
  for (let i = 0; i < dotCount; i++) {
    const a = baseRot + (i * Math.PI * 2) / dotCount;
    const x = cx + Math.cos(a) * dotRadius;
    const y = cy + Math.sin(a) * dotRadius;
    ctx.beginPath();
    ctx.arc(x, y, i % 4 === 0 ? 1.4 : 0.9, 0, Math.PI * 2);
    ctx.fillStyle =
      i % 4 === 0
        ? `rgba(${PLUM}, ${(0.055 * opacityScale).toFixed(4)})`
        : `rgba(${BRASS}, ${(0.068 * opacityScale).toFixed(4)})`;
    ctx.fill();
  }

  // Intersection diamond studs (brass, plum, and whisper gold core)
  for (let i = 0; i < sectors; i++) {
    const a = baseRot + i * step;
    const dx = cx + Math.cos(a) * radius * 0.56;
    const dy = cy + Math.sin(a) * radius * 0.56;
    pathDiamond(ctx, dx, dy, Math.max(2.6, radius * 0.03), Math.max(1.5, radius * 0.016), a);
    ctx.fillStyle = `rgba(${GOLD}, ${(0.075 * opacityScale).toFixed(4)})`;
    ctx.fill();
    ctx.strokeStyle = `rgba(${BRASS}, ${(0.072 * opacityScale).toFixed(4)})`;
    ctx.lineWidth = 0.6;
    ctx.stroke();

    const aHalf = a + step * 0.5;
    const px = cx + Math.cos(aHalf) * radius * 0.87;
    const py = cy + Math.sin(aHalf) * radius * 0.87;
    pathDiamond(ctx, px, py, Math.max(2.0, radius * 0.022), Math.max(1.2, radius * 0.012), aHalf);
    ctx.fillStyle = `rgba(${PLUM}, ${(0.048 * opacityScale).toFixed(4)})`;
    ctx.fill();
  }

  // 5. Quiet outer scalloped arc halo
  const scallopRadius = radius * 1.07;
  const arcHalf = step * 0.34;
  ctx.strokeStyle = `rgba(${BRASS}, ${(0.038 * opacityScale).toFixed(4)})`;
  ctx.lineWidth = 0.6;
  for (let i = 0; i < sectors * 2; i++) {
    const a = baseRot + i * fineStep;
    ctx.beginPath();
    ctx.arc(
      cx + Math.cos(a) * (radius * 1.0),
      cy + Math.sin(a) * (radius * 1.0),
      radius * 0.07,
      a - arcHalf * 1.8,
      a + arcHalf * 1.8,
    );
    ctx.stroke();
  }

  // Outermost whisper guide ring
  ctx.beginPath();
  ctx.arc(cx, cy, scallopRadius, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(${BRASS}, ${(0.032 * opacityScale).toFixed(4)})`;
  ctx.lineWidth = 0.55;
  ctx.stroke();

  ctx.restore();
}

/** Tiny hairline octagonal corner flourishes framing the viewport. */
function drawCornerFlourishes(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  isWide: boolean,
) {
  const reach = isWide ? 42 : Math.max(22, Math.min(32, width * 0.075));
  const pad = isWide ? 18 : 10;
  const corners = [
    { x: pad, y: pad, sx: 1, sy: 1 },
    { x: width - pad, y: pad, sx: -1, sy: 1 },
    { x: pad, y: height - pad, sx: 1, sy: -1 },
    { x: width - pad, y: height - pad, sx: -1, sy: -1 },
  ];

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (const c of corners) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.scale(c.sx, c.sy);

    // Outer hairline L-bracket with chamfered octagonal corner
    const chamfer = reach * 0.24;
    ctx.beginPath();
    ctx.moveTo(0, reach);
    ctx.lineTo(0, chamfer);
    ctx.lineTo(chamfer, 0);
    ctx.lineTo(reach, 0);
    ctx.strokeStyle = `rgba(${BRASS}, 0.072)`;
    ctx.lineWidth = 0.8;
    ctx.stroke();

    // Inner nested brass arc
    ctx.beginPath();
    ctx.moveTo(0, reach * 0.62);
    ctx.quadraticCurveTo(reach * 0.16, reach * 0.16, reach * 0.62, 0);
    ctx.strokeStyle = `rgba(${PLUM}, 0.048)`;
    ctx.lineWidth = 0.6;
    ctx.stroke();

    // Single nested filigree diamond
    const dOff = chamfer * 0.92;
    pathDiamond(ctx, dOff, dOff, reach * 0.095, reach * 0.095, Math.PI / 4);
    ctx.fillStyle = `rgba(${GOLD}, 0.07)`;
    ctx.fill();
    ctx.strokeStyle = `rgba(${BRASS}, 0.068)`;
    ctx.lineWidth = 0.6;
    ctx.stroke();

    // Subtle terminal dots
    ctx.fillStyle = `rgba(${PLUM}, 0.055)`;
    ctx.beginPath();
    ctx.arc(reach, 0, 1.15, 0, Math.PI * 2);
    ctx.arc(0, reach, 1.15, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  ctx.restore();
}

/**
 * Generates the static high-DPI offscreen layer containing all jaali mandala
 * arcs (strictly clipped & softly feathered inside the outer margins) plus
 * tiny hairline corner flourishes.
 */
function buildStaticLayer(
  width: number,
  height: number,
  dpr: number,
): HTMLCanvasElement {
  const off = document.createElement("canvas");
  off.width = Math.max(1, Math.round(width * dpr));
  off.height = Math.max(1, Math.round(height * dpr));
  const ctx = off.getContext("2d");
  if (!ctx) return off;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const rng = mulberry32(MASTER_SEED);
  const { marginWidth, isWide } = getMarginMetrics(width);

  // Subtle margin-clipped filigree layer rendered on its own buffer so we can
  // feather the inner boundary gently toward transparent cream.
  const marginLayer = document.createElement("canvas");
  marginLayer.width = off.width;
  marginLayer.height = off.height;
  const mctx = marginLayer.getContext("2d");

  if (mctx) {
    mctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const drawSide = (side: "left" | "right") => {
      mctx.save();
      const clipX = side === "left" ? 0 : width - marginWidth;
      mctx.beginPath();
      mctx.rect(clipX, 0, marginWidth, height);
      mctx.clip();

      const scaleFactor = isWide ? 1.0 : 0.72;
      const primaryR = isWide
        ? Math.min(marginWidth * 1.16, height * 0.29, 250)
        : Math.max(58, marginWidth * 1.9);
      const secondaryR = primaryR * (0.58 + rng() * 0.08);

      const primaryY =
        side === "left"
          ? height * (0.31 + rng() * 0.05)
          : height * (0.64 + rng() * 0.05);
      const secondaryY =
        side === "left"
          ? height * (0.8 + rng() * 0.06)
          : height * (0.2 + rng() * 0.05);

      const primaryCx =
        side === "left"
          ? isWide
            ? -primaryR * 0.22
            : -primaryR * 0.66
          : isWide
            ? width + primaryR * 0.22
            : width + primaryR * 0.66;

      const secondaryCx =
        side === "left"
          ? isWide
            ? -secondaryR * 0.14
            : -secondaryR * 0.68
          : isWide
            ? width + secondaryR * 0.14
            : width + secondaryR * 0.68;

      drawJaaliRosette(mctx, primaryCx, primaryY, primaryR, rng, scaleFactor);
      if (height >= 540) {
        drawJaaliRosette(
          mctx,
          secondaryCx,
          secondaryY,
          secondaryR,
          rng,
          scaleFactor * 0.88,
        );
      }

      // Vertical hairline brass rule subtly anchoring the outer edge
      if (isWide) {
        const lineX = side === "left" ? 18 : width - 18;
        mctx.beginPath();
        mctx.moveTo(lineX, 76);
        mctx.lineTo(lineX, height - 76);
        mctx.strokeStyle = `rgba(${BRASS}, 0.036)`;
        mctx.lineWidth = 0.6;
        mctx.stroke();
      }

      mctx.restore();
    };

    drawSide("left");
    drawSide("right");

    // Softly feather the inner edge of each margin band so arcs dissolve quietly
    mctx.globalCompositeOperation = "destination-in";
    const maskGrad = mctx.createLinearGradient(0, 0, width, 0);
    const fadeOuter = Math.min(0.45, marginWidth / Math.max(1, width));
    const fadeInner = Math.min(0.49, (marginWidth * 0.68) / Math.max(1, width));

    maskGrad.addColorStop(0, "rgba(0,0,0,1)");
    maskGrad.addColorStop(Math.max(0.01, fadeInner), "rgba(0,0,0,0.88)");
    maskGrad.addColorStop(Math.max(0.02, fadeOuter), "rgba(0,0,0,0)");
    maskGrad.addColorStop(Math.min(0.98, 1 - fadeOuter), "rgba(0,0,0,0)");
    maskGrad.addColorStop(Math.min(0.99, 1 - fadeInner), "rgba(0,0,0,0.88)");
    maskGrad.addColorStop(1, "rgba(0,0,0,1)");

    mctx.fillStyle = maskGrad;
    mctx.fillRect(0, 0, width, height);
    mctx.globalCompositeOperation = "source-over";

    ctx.drawImage(marginLayer, 0, 0, width, height);
  }

  // Hairline octagonal corner flourishes sit cleanly in all four corners
  drawCornerFlourishes(ctx, width, height, isWide);

  return off;
}

/** Creates a bounded, seeded field of gently ascending golden varq motes. */
function createVarqMotes(count: number, seed: number): VarqMote[] {
  const rng = mulberry32(seed ^ 0x9e3779b9);
  const motes: VarqMote[] = [];

  for (let i = 0; i < count; i++) {
    const side: "left" | "right" = i % 2 === 0 ? "left" : "right";
    const kindRoll = rng();
    const kind: VarqMote["kind"] =
      kindRoll < 0.42 ? "leaf" : kindRoll < 0.78 ? "speck" : "diamond";
    const toneRoll = rng();
    const tone: VarqMote["tone"] =
      toneRoll < 0.56 ? "brass" : toneRoll < 0.88 ? "gold" : "plum";

    motes.push({
      side,
      edgeRatio: 0.14 + rng() * 0.72,
      y: rng(),
      vy: 4.5 + rng() * 6.5, // calm upward drift (px/s)
      size:
        kind === "speck"
          ? 0.9 + rng() * 1.1
          : kind === "diamond"
            ? 1.8 + rng() * 1.7
            : 2.0 + rng() * 2.2,
      baseAlpha:
        tone === "plum"
          ? 0.08 + rng() * 0.06
          : tone === "gold"
            ? 0.14 + rng() * 0.1
            : 0.1 + rng() * 0.09,
      freqX: 0.16 + rng() * 0.22,
      freqX2: 0.07 + rng() * 0.11,
      ampX: 5 + rng() * 10,
      phaseX: rng() * Math.PI * 2,
      phaseX2: rng() * Math.PI * 2,
      pulseFreq: 0.28 + rng() * 0.44,
      pulsePhase: rng() * Math.PI * 2,
      angle: rng() * Math.PI * 2,
      spin: (rng() - 0.5) * 0.28,
      kind,
      tone,
    });
  }

  return motes;
}

function drawMotes(
  ctx: CanvasRenderingContext2D,
  motes: VarqMote[],
  width: number,
  height: number,
  marginWidth: number,
  timeSec: number,
) {
  const safeSpan = Math.max(12, marginWidth - 16);

  for (const mote of motes) {
    // Gentle layered sine flow curve confined to that flank's margin corridor
    const sway =
      Math.sin(timeSec * mote.freqX + mote.phaseX) * mote.ampX +
      Math.sin(timeSec * mote.freqX2 + mote.phaseX2) * (mote.ampX * 0.38);

    const maxSway = Math.min(safeSpan * 0.26, 14);
    const clampedSway = Math.max(-maxSway, Math.min(maxSway, sway));

    const anchorX =
      mote.side === "left"
        ? 8 + mote.edgeRatio * safeSpan
        : width - 8 - mote.edgeRatio * safeSpan;

    const x = anchorX + clampedSway;
    const y = mote.y * height;

    // Gentle vertical fade near top & bottom viewport edges
    const edgeFade =
      Math.min(1, Math.max(0, mote.y / 0.12)) *
      Math.min(1, Math.max(0, (1 - mote.y) / 0.12));

    // Asynchronous harmonic breathing in opacity
    const breath = 0.32 + 0.68 * (0.5 + 0.5 * Math.sin(timeSec * mote.pulseFreq + mote.pulsePhase));
    const alpha = mote.baseAlpha * breath * edgeFade;
    if (alpha <= 0.004) continue;

    const rot = mote.angle + timeSec * mote.spin;
    const rgb =
      mote.tone === "plum" ? PLUM : mote.tone === "gold" ? GOLD : BRASS;

    ctx.save();
    ctx.translate(x, y);

    // Whisper-soft warm butter-gold halo for brass/gold motes
    if (mote.tone !== "plum") {
      const glowR = mote.size * 3.4;
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, glowR);
      grad.addColorStop(0, `rgba(${GOLD}, ${(alpha * 0.9).toFixed(4)})`);
      grad.addColorStop(0.45, `rgba(${BRASS}, ${(alpha * 0.24).toFixed(4)})`);
      grad.addColorStop(1, `rgba(${GOLD}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, glowR, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.rotate(rot);

    if (mote.kind === "speck") {
      ctx.beginPath();
      ctx.arc(0, 0, mote.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(4)})`;
      ctx.fill();
    } else if (mote.kind === "diamond") {
      pathDiamond(ctx, 0, 0, mote.size, mote.size * 0.62, 0);
      ctx.fillStyle = `rgba(${rgb}, ${(alpha * 0.85).toFixed(4)})`;
      ctx.fill();
      if (mote.tone === "gold") {
        ctx.strokeStyle = `rgba(${BRASS}, ${(alpha * 0.72).toFixed(4)})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    } else {
      // Delicate fluttering edible gold-leaf (varq) ribbon fleck
      const flutter = 0.45 + 0.55 * Math.abs(Math.sin(timeSec * mote.pulseFreq * 1.15 + mote.phaseX));
      const w = mote.size * 1.45;
      const h = Math.max(0.55, mote.size * 0.58 * flutter);
      ctx.fillStyle = `rgba(${rgb}, ${(alpha * 0.92).toFixed(4)})`;
      ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
      if (mote.tone === "gold") {
        ctx.strokeStyle = `rgba(${BRASS}, ${(alpha * 0.65).toFixed(4)})`;
        ctx.lineWidth = 0.45;
        ctx.strokeRect(-w * 0.5, -h * 0.5, w, h);
      }
    }

    ctx.restore();
  }
}

export function JaaliAmbientCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReducedMotion = motionQuery.matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    let marginWidth = getMarginMetrics(width).marginWidth;

    let staticLayer = buildStaticLayer(width, height, dpr);
    let motes = createVarqMotes(
      width >= 1024 ? DESKTOP_MOTE_COUNT : COMPACT_MOTE_COUNT,
      MASTER_SEED,
    );

    let rafId: number | null = null;
    let resizeRafId: number | null = null;
    let lastTimestamp = 0;
    let elapsedSec = 0;

    const configureCanvasSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      marginWidth = getMarginMetrics(width).marginWidth;

      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      staticLayer = buildStaticLayer(width, height, dpr);
      const targetCount = width >= 1024 ? DESKTOP_MOTE_COUNT : COMPACT_MOTE_COUNT;
      if (motes.length !== targetCount) {
        motes = createVarqMotes(targetCount, MASTER_SEED);
      }
    };

    const renderFrame = (timeSec: number) => {
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(staticLayer, 0, 0, width, height);
      drawMotes(ctx, motes, width, height, marginWidth, timeSec);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTimestamp = 0;
    };

    const tick = (timestamp: number) => {
      if (document.hidden || prefersReducedMotion) {
        rafId = null;
        return;
      }

      if (lastTimestamp === 0) {
        lastTimestamp = timestamp;
      }
      const dt = Math.min(0.064, Math.max(0, (timestamp - lastTimestamp) / 1000));
      lastTimestamp = timestamp;
      elapsedSec += dt;

      // Calm upward ascent wrapping seamlessly below the lower frame edge
      const h = Math.max(1, height);
      for (const mote of motes) {
        mote.y -= (mote.vy * dt) / h;
        if (mote.y < -0.04) {
          mote.y = 1.04;
        }
      }

      renderFrame(elapsedSec);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (prefersReducedMotion || document.hidden || rafId !== null) return;
      lastTimestamp = 0;
      rafId = window.requestAnimationFrame(tick);
    };

    const handleResize = () => {
      if (resizeRafId !== null) return;
      resizeRafId = window.requestAnimationFrame(() => {
        resizeRafId = null;
        configureCanvasSize();
        renderFrame(prefersReducedMotion ? 0 : elapsedSec);
      });
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (!prefersReducedMotion) {
        startLoop();
      }
    };

    const handleMotionPreferenceChange = (event: MediaQueryListEvent) => {
      prefersReducedMotion = event.matches;
      if (prefersReducedMotion) {
        stopLoop();
        renderFrame(0);
      } else {
        startLoop();
      }
    };

    configureCanvasSize();
    renderFrame(0);
    if (!prefersReducedMotion) {
      startLoop();
    }

    window.addEventListener("resize", handleResize, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);
    if (typeof motionQuery.addEventListener === "function") {
      motionQuery.addEventListener("change", handleMotionPreferenceChange);
    } else {
      motionQuery.addListener(handleMotionPreferenceChange);
    }

    return () => {
      stopLoop();
      if (resizeRafId !== null) {
        window.cancelAnimationFrame(resizeRafId);
        resizeRafId = null;
      }
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (typeof motionQuery.removeEventListener === "function") {
        motionQuery.removeEventListener("change", handleMotionPreferenceChange);
      } else {
        motionQuery.removeListener(handleMotionPreferenceChange);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
