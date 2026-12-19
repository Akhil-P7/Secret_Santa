"use client";
import { useEffect, useRef } from "react";

type Flake = { x: number; y: number; speed: number; drift: number; phase: number; alpha: number; sprite: number };

/** Sprite radii; each flake uses the nearest. Drawing a pre-rendered sprite is much cheaper than two arcs. */
const RADII = [1.4, 2, 2.6, 3.2];
/** Redraw at most ~30 times a second: flakes move under 2 px a frame, so it looks the same and costs half. */
const FRAME_MS = 1000 / 30 - 2;

/** A flake with its pale-blue halo (so white flakes stay visible on a white page), at the canvas's pixel ratio. */
function sprite(r: number, dpr: number) {
  const size = Math.ceil((r + 1) * 2 * dpr) + 2;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  if (!g) return c;
  const mid = size / 2;
  g.fillStyle = "rgba(125, 195, 238, 0.55)";
  g.beginPath();
  g.arc(mid, mid, (r + 0.9) * dpr, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#fff";
  g.beginPath();
  g.arc(mid, mid, r * dpr, 0, Math.PI * 2);
  g.fill();
  return c;
}

/** Gentle snowfall behind the page content. Off for reduced-motion users and when the tab is hidden. */
export default function Snowfall({ enabled = true, density = 1 }: { enabled?: boolean; density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !enabled) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let flakes: Flake[] = [];
    let raf = 0;
    let w = 0;
    let h = 0;
    let last = 0;
    let drawn = 0;
    let sprites: HTMLCanvasElement[] = [];

    const make = (anywhere: boolean): Flake => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -8,
      speed: 18 + Math.random() * 36, // pixels per second
      drift: 8 + Math.random() * 18,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.55 + Math.random() * 0.45,
      sprite: Math.floor(Math.random() * RADII.length),
    });

    const resize = () => {
      // Soft dots don't need full phone density; 1.5x keeps them crisp and the canvas small.
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      sprites = RADII.map(r => sprite(r, dpr));
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(110, (w * h) / 14000) * density);
      flakes = Array.from({ length: count }, () => make(true));
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now - drawn < FRAME_MS) return;
      drawn = now;
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.speed * dt;
        f.phase += dt * 0.8;
        if (f.y > h + 8) Object.assign(f, make(false));
        const img = sprites[f.sprite];
        const half = img.width / 2 / (canvas.width / w);
        ctx.globalAlpha = f.alpha;
        ctx.drawImage(img, f.x + Math.sin(f.phase) * f.drift - half, f.y - half, half * 2, half * 2);
      }
      ctx.globalAlpha = 1;
    };

    const start = () => {
      if (raf || reduce.matches || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    const onMotionPref = () => {
      if (reduce.matches) {
        stop();
        ctx.clearRect(0, 0, w, h);
      } else start();
    };

    resize();
    start();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    reduce.addEventListener("change", onMotionPref);
    return () => {
      stop();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      reduce.removeEventListener("change", onMotionPref);
    };
  }, [enabled, density]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0" />;
}
