"use client";

import { useEffect, useRef } from "react";

interface MathBackgroundProps {
  theme: "dark" | "light";
  paused: boolean;
}

interface FloatingSymbol {
  text: string;
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  speedY: number;
  driftX: number;
  phase: number;
  size: number;
  opacity: number;
  rotation: number;
  rotSpeed: number;
  isFormula: boolean;
}

const MATH_ITEMS: { text: string; isFormula: boolean }[] = [
  { text: "sin²θ + cos²θ = 1", isFormula: true },
  { text: "∫ f(x) dx", isFormula: true },
  { text: "a² + b² = c²", isFormula: true },
  { text: "Δ = b² − 4ac", isFormula: true },
  { text: "lim sin(x)/x", isFormula: true },
  { text: "∑ n²", isFormula: true },
  { text: "f′(x)", isFormula: true },
  { text: "φ ≈ 1.618", isFormula: true },
  { text: "π ≈ 3.1415", isFormula: true },
  { text: "∀x ∈ ℝ", isFormula: true },
  { text: "P(A∩B)", isFormula: true },
  { text: "det(A)", isFormula: true },
  { text: "∂u/∂t", isFormula: true },
  { text: "√2", isFormula: false },
  { text: "∞", isFormula: false },
  { text: "∇", isFormula: false },
  { text: "θ", isFormula: false },
  { text: "λ", isFormula: false },
  { text: "Σ", isFormula: false },
  { text: "∫", isFormula: false },
  { text: "Ω", isFormula: false },
  { text: "≠", isFormula: false },
];

function createSymbols(): FloatingSymbol[] {
  return MATH_ITEMS.map((item, i) => {
    // Deterministic pseudo-random distribution favoring outer margins cleanly
    const seed = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    const r1 = seed - Math.floor(seed);
    const seed2 = Math.sin(i * 93.9898 + 19.123) * 28461.231;
    const r2 = seed2 - Math.floor(seed2);
    const side = i % 2 === 0 ? 0.04 + r1 * 0.24 : 0.72 + r1 * 0.24;

    return {
      text: item.text,
      x: i % 5 === 0 ? 0.08 + r1 * 0.84 : side,
      y: (i / MATH_ITEMS.length + r2 * 0.12) % 1,
      speedY: 0.0045 + r2 * 0.007,
      driftX: (r1 - 0.5) * 0.012,
      phase: r2 * Math.PI * 2,
      size: item.isFormula ? 14 + (i % 3) * 3 : 22 + (i % 3) * 8,
      opacity: item.isFormula ? 0.22 + (i % 3) * 0.07 : 0.16 + (i % 3) * 0.06,
      rotation: (r1 - 0.5) * 0.24,
      rotSpeed: (r2 - 0.5) * 0.035,
      isFormula: item.isFormula,
    };
  });
}

export function MathBackground({ theme, paused }: MathBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const coordRef = useRef<HTMLSpanElement | null>(null);
  const themeRef = useRef(theme);
  const pausedRef = useRef(paused);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const symbols = createSymbols();
    const pointer = { x: 0.5, y: 0.5, active: false, tx: 0.5, ty: 0.5 };
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let time = 0;
    let lastTs = performance.now();

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.tx = e.clientX / Math.max(width, 1);
      pointer.ty = e.clientY / Math.max(height, 1);
      pointer.active = true;

      if (coordRef.current) {
        const cx = ((e.clientX - width / 2) / 60).toFixed(1);
        const cy = (-(e.clientY - height / 2) / 60).toFixed(1);
        coordRef.current.textContent = `(x, y) = (${Number(cx) >= 0 ? "+" : ""}${cx}, ${Number(cy) >= 0 ? "+" : ""}${cy})`;
      }
    };

    const drawGrid = (isDark: boolean, t: number, px: number, py: number) => {
      const step = width < 640 ? 44 : 56;
      const offsetX = ((t * 6) % step) + (px - 0.5) * -14;
      const offsetY = ((t * 3.5) % step) + (py - 0.5) * -10;

      ctx.save();
      ctx.lineWidth = 1;

      // Minor grid
      ctx.strokeStyle = isDark
        ? "rgba(147, 197, 253, 0.055)"
        : "rgba(29, 78, 216, 0.055)";
      ctx.beginPath();
      for (let x = offsetX % step; x < width; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = offsetY % step; y < height; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // Subtle major Cartesian axes centered horizontally
      const axisX = width * 0.5 + (px - 0.5) * -8;
      const axisY = height * 0.52 + (py - 0.5) * -6;
      ctx.strokeStyle = isDark
        ? "rgba(147, 197, 253, 0.13)"
        : "rgba(29, 78, 216, 0.13)";
      ctx.beginPath();
      ctx.moveTo(0, axisY);
      ctx.lineTo(width, axisY);
      ctx.moveTo(axisX, 0);
      ctx.lineTo(axisX, height);
      ctx.stroke();

      // Axis tick marks
      ctx.beginPath();
      for (let dx = -Math.ceil(width / step); dx <= Math.ceil(width / step); dx++) {
        if (dx === 0) continue;
        const tx = axisX + dx * step;
        if (tx >= 0 && tx <= width) {
          ctx.moveTo(tx, axisY - 4);
          ctx.lineTo(tx, axisY + 4);
        }
      }
      for (let dy = -Math.ceil(height / step); dy <= Math.ceil(height / step); dy++) {
        if (dy === 0) continue;
        const ty = axisY + dy * step;
        if (ty >= 0 && ty <= height) {
          ctx.moveTo(axisX - 4, ty);
          ctx.lineTo(axisX + 4, ty);
        }
      }
      ctx.stroke();
      ctx.restore();
    };

    const drawWaves = (isDark: boolean, t: number) => {
      const baseY1 = height * 0.68;
      const baseY2 = height * 0.34;
      const amp1 = Math.min(height * 0.085, 62);
      const amp2 = Math.min(height * 0.055, 42);
      const freq1 = (Math.PI * 2) / Math.max(width * 0.62, 420);
      const freq2 = (Math.PI * 2) / Math.max(width * 0.45, 340);

      ctx.save();
      // Sine wave (sky blue)
      ctx.beginPath();
      ctx.strokeStyle = isDark
        ? "rgba(56, 189, 248, 0.28)"
        : "rgba(2, 132, 199, 0.22)";
      ctx.lineWidth = 1.6;
      for (let x = 0; x <= width; x += 6) {
        const y =
          baseY1 +
          Math.sin(x * freq1 - t * 0.55) * amp1 +
          Math.sin(x * freq1 * 0.5 + t * 0.28) * (amp1 * 0.22);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Cosine wave (royal blue dashed)
      ctx.beginPath();
      ctx.setLineDash([6, 8]);
      ctx.strokeStyle = isDark
        ? "rgba(96, 165, 250, 0.24)"
        : "rgba(29, 78, 216, 0.2)";
      ctx.lineWidth = 1.3;
      for (let x = 0; x <= width; x += 8) {
        const y = baseY2 + Math.cos(x * freq2 + t * 0.42) * amp2;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Moving dot riding the sine wave
      const markerX = ((t * 58) % (width + 80)) - 40;
      const markerY =
        baseY1 +
        Math.sin(markerX * freq1 - t * 0.55) * amp1 +
        Math.sin(markerX * freq1 * 0.5 + t * 0.28) * (amp1 * 0.22);

      ctx.beginPath();
      ctx.arc(markerX, markerY, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? "rgba(96, 165, 250, 0.8)" : "rgba(29, 78, 216, 0.72)";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(markerX, markerY, 9, 0, Math.PI * 2);
      ctx.strokeStyle = isDark ? "rgba(96, 165, 250, 0.28)" : "rgba(29, 78, 216, 0.22)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    };

    const drawUnitCircle = (isDark: boolean, t: number, px: number, py: number) => {
      const compact = width < 820;
      const radius = compact ? Math.min(width * 0.16, 68) : Math.min(width * 0.088, 108);
      const cx = compact
        ? width - radius * 0.85
        : width * 0.84 + (px - 0.5) * -18;
      const cy = compact
        ? radius * 1.1
        : height * 0.27 + (py - 0.5) * -14;

      const angle = -t * 0.42;
      const vx = cx + Math.cos(angle) * radius;
      const vy = cy + Math.sin(angle) * radius;

      ctx.save();
      const strokeSoft = isDark
        ? "rgba(147, 197, 253, 0.18)"
        : "rgba(29, 78, 216, 0.16)";
      const accent = isDark
        ? "rgba(96, 165, 250, 0.58)"
        : "rgba(29, 78, 216, 0.48)";
      const sky = isDark
        ? "rgba(56, 189, 248, 0.48)"
        : "rgba(2, 132, 199, 0.42)";

      // Circle
      ctx.strokeStyle = strokeSoft;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      // Local axes
      ctx.beginPath();
      ctx.moveTo(cx - radius - 14, cy);
      ctx.lineTo(cx + radius + 14, cy);
      ctx.moveTo(cx, cy - radius - 14);
      ctx.lineTo(cx, cy + radius + 14);
      ctx.stroke();

      // Projection dashed lines (cos & sin)
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = sky;
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      ctx.lineTo(vx, cy);
      ctx.moveTo(vx, vy);
      ctx.lineTo(cx, vy);
      ctx.stroke();
      ctx.setLineDash([]);

      // Angle arc θ
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(18, radius * 0.28), angle, 0, false);
      ctx.stroke();

      // Radius vector
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(vx, vy);
      ctx.stroke();

      // Point on circumference
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(vx, vy, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Labels
      if (!compact) {
        ctx.font = 'italic 13px "STIX Two Text", Georgia, serif';
        ctx.fillStyle = isDark
          ? "rgba(191, 219, 254, 0.44)"
          : "rgba(30, 64, 175, 0.48)";
        ctx.fillText("cos θ", (cx + vx) / 2 - 12, cy + 16);
        ctx.fillText("sin θ", vx + 8, (cy + vy) / 2 + 4);
        ctx.fillStyle = accent;
        ctx.fillText("r = 1", (cx + vx) / 2 - 18, (cy + vy) / 2 - 8);
      }

      ctx.restore();
    };

    const drawSymbols = (isDark: boolean, t: number, px: number, py: number) => {
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (const sym of symbols) {
        const yNorm = ((sym.y - t * sym.speedY) % 1 + 1) % 1;
        const xNorm =
          sym.x + Math.sin(t * 0.45 + sym.phase) * sym.driftX + (px - 0.5) * -0.02;
        const drawX = xNorm * width;
        const drawY = yNorm * height + (py - 0.5) * -10;

        // Soft fade near top/bottom edges
        const edgeFade = Math.min(yNorm / 0.14, (1 - yNorm) / 0.14, 1);
        const alpha = sym.opacity * edgeFade * (isDark ? 1 : 0.88);
        if (alpha <= 0.01) continue;

        ctx.save();
        ctx.translate(drawX, drawY);
        ctx.rotate(sym.rotation + Math.sin(t * 0.3 + sym.phase) * 0.05);
        ctx.font = sym.isFormula
          ? `italic ${sym.size}px "STIX Two Text", Georgia, serif`
          : `400 ${sym.size}px "STIX Two Text", Georgia, serif`;
        ctx.fillStyle = isDark
          ? `rgba(191, 219, 254, ${alpha})`
          : `rgba(29, 78, 216, ${alpha * 0.92})`;
        ctx.fillText(sym.text, 0, 0);
        ctx.restore();
      }
      ctx.restore();
    };

    const render = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;

      if (!pausedRef.current && !prefersReduced) {
        time += dt;
      }

      // Smooth pointer follow
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;

      const isDark = themeRef.current === "dark";
      ctx.clearRect(0, 0, width, height);

      drawGrid(isDark, time, pointer.x, pointer.y);
      drawWaves(isDark, time);
      drawUnitCircle(isDark, time, pointer.x, pointer.y);
      drawSymbols(isDark, time, pointer.x, pointer.y);

      rafId = requestAnimationFrame(render);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      />
      {/* Subtle coordinate readout in corner on desktop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-4 left-5 z-10 hidden items-center gap-2 font-mono text-[11px] tracking-wide text-[var(--text-muted)] opacity-75 sm:flex"
      >
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--accent)] opacity-80" />
        <span ref={coordRef}>(x, y) = (0.0, 0.0)</span>
      </div>
      {/* Subtle parametric signature in opposite corner */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-4 right-5 z-10 hidden font-serif text-xs italic tracking-wide text-[var(--text-muted)] opacity-70 sm:block"
      >
        y = A sin(kx − ωt)
      </div>
    </>
  );
}
