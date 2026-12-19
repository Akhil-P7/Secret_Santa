# Secret Santa, Sorted — theme

Dec 18, 2026 · @Asher

## Theme idea: “First Snow”

The app should feel like opening the curtains on the first snowy morning of December: mostly white, cool light blue, quiet, with one warm surprise (the red ribbon) saved for the moment you unwrap your giftee.

- **White and light blue do the work.** Pages are white; light blue fills sections, chips and highlights; a deep navy carries text so everything stays readable.
- **Christmas comes from details, not clutter.** Soft snowfall, rounded “snow-soft” corners, a gold star on the logo, and a red ribbon that appears only in the reveal. No clip-art Santas, no flashing lights.
- **Calm first, delight at one moment.** Forms and lists are plain and fast. The unwrap reveal is where all the motion goes, so it feels special.
- **Readable on a cheap phone in sunlight.** Every text colour pair below passes WCAG AA contrast.

## Colour palette

Twelve colours: five whites and blues for surfaces, four blues for brand and text, and three festive accents used sparingly. Contrast ratios were computed with the WCAG 2 formula; 4.5 : 1 is the minimum for normal text.

| Colour | Swatch | Hex | Use | As text on white |
| --- | --- | --- | --- | --- |
| Snow |  | `#FFFFFF` | Page background, cards | — |
| Frost |  | `#F4F9FE` | Section bands, header gradient | — |
| Ice 100 |  | `#E3F1FC` | Chips, selected rows, soft fills | — |
| Ice 200 |  | `#C6E3F8` | Borders, dividers, disabled fills | 1.33 : 1, decoration only |
| Sky |  | `#7DC3EE` | Focus ring, snow halo, illustrations | 1.92 : 1, decoration only |
| Glacier Blue |  | `#1D6FB8` | Primary buttons, links, active states | 5.23 : 1 (white text on it: 5.23 : 1) |
| Deep Glacier |  | `#155A96` | Button hover, chip text | 7.16 : 1 |
| Midnight |  | `#0E2A47` | Headings and body text | 14.57 : 1 |
| Slate |  | `#48627E` | Secondary text, hints | 6.32 : 1 |
| Berry |  | `#C62839` | Reveal ribbon, errors | 5.58 : 1 |
| Star Gold |  | `#E9B949` | Logo star, “Revealed” chip (with Midnight text, 7.98 : 1) | Decoration only |
| Pine |  | `#1F7A4D` | Success (“Gift received”) | 5.32 : 1 |

On light-blue surfaces the text pairs still pass: Midnight on Ice 100 is 12.67 : 1, Slate on Ice 100 is 5.49 : 1, Glacier Blue on Ice 100 is 4.54 : 1 (only just: use it there for bold labels, not small print).

## Typography

Two free Google Fonts, both loaded with `next/font`: Fraunces for headings (a soft, slightly storybook serif that feels festive without being a novelty font) and Nunito for everything else (rounded, friendly, very readable on phones).

| Use | Font | Size / line height | Weight |
| --- | --- | --- | --- |
| Hero title | Fraunces | 40 / 44 px (28 / 32 on phones) | 600 |
| Page title | Fraunces | 28 / 34 px | 600 |
| Section title | Fraunces | 20 / 28 px | 600 |
| Body | Nunito | 16 / 24 px | 400 |
| Labels, buttons | Nunito | 15 / 20 px | 700 |
| Small print, hints | Nunito | 13 / 18 px | 400 |
| Prices (₹) | Nunito, tabular numbers | as body | 700 |

Rules: sentence case everywhere (“Add a wish”, not “Add A Wish”); never below 13 px; Fraunces only for headings, never for paragraphs or buttons.

## Components

Every component uses the same three ideas: frosted white surfaces, soft rounded corners (16 px for inputs, 22 px for cards, fully round for buttons and chips), and a soft blue shadow instead of grey, so the whole app feels cold-bright rather than flat. (Updated Dec 19 to match the UI references: pill buttons and frosted cards.)

| Component | Look | States |
| --- | --- | --- |
| Primary button | Glacier Blue `#1D6FB8` pill (fully rounded), white text, 48 px tall, a faint white top highlight that fades out by mid-height (label stays above 4.5 : 1) | Hover: Deep Glacier `#155A96`; focus: focus ring (below); disabled: Ice 200 fill, Slate text |
| Secondary button | White pill, Glacier Blue text, 1 px Ice 200 border, 48 px tall (44 px for small) | Hover: Frost fill |
| Card (frosted) | White at 86 % opacity with a 14 px backdrop blur, 22 px corners, 1 px Ice 200 border, shadow `0 8px 24px rgba(29,111,184,0.08)`, 20–24 px padding (`frosted` utility) | Selected: 2 px Glacier Blue outline |
| Input | White, 1.5 px Ice 200 border, 16 px corners, 48 px tall, label above (never placeholder-only), optional 0/100 counter | Focus: Glacier Blue border + focus ring; error: Berry border + “⚠” message below |
| Chip / badge | Ice 100 fill, Deep Glacier text, fully rounded | Status chips: Open (Ice), Drawn (Glacier Blue, white text), Revealed (Star Gold, Midnight text) |
| Price tag | Midnight text, tabular numbers, ₹ symbol | Over budget: Berry text + “Over budget” label (never colour alone) |
| Gift box (reveal) | White box, Ice 200 lines, Berry ribbon, Star Gold tag | Closed → shaking → lid lifting → card revealed |
| Page header | Logo (Glacier gift with gold star), “Let it snow” pill switch, settings menu (name in this group, snow switch, sign out) | — |
| Scene band | Inline SVG art from `src/components/art/`: snowy pines (sky, glacier, deep), soft drifts, optional snowman with Berry scarf holding a gift, optional cabin with Star Gold windows | Headings sit above the band, never on it, so art can't collide with text on 360 px phones |
| Bottom nav (inside a group, phones) | Frosted pill bar: Home, My wishes, My giftee, Members; icon + label | Active: Glacier Blue icon and label on an Ice 100 pill; on desktop it becomes a top tab bar |

Icons: one outline icon set (for example Lucide), 1.75 px stroke, Glacier Blue or Slate. Snowflake icon used sparingly as a section divider.

## Motion

Two pieces of motion carry the Christmas feeling: a light snowfall on every page and a gift-unwrap reveal on the giftee screen. Everything else moves only to confirm an action (150–200 ms fades and slides).

**Snowfall (every page)**

- A single full-screen `<canvas>` behind the content, so snow never covers text or buttons.
- About 25 flakes on a phone and up to 110 on a large screen; each falls at 18–54 px per second and sways gently side to side.
- White flakes with a pale-blue halo, so they show on both white pages and light-blue bands.
- Stops completely when the tab is hidden (saves battery) and never runs for people who set “reduce motion” on their phone or computer.
- A small “Let it snow” toggle in the header lets anyone switch it off.

**Gift-unwrap reveal (giftee screen, once per group)**

1. A closed white gift box with a Berry ribbon sits in the centre on soft light rays (a slowly rotating conic gradient of white and Ice 100, one turn every 28 s): “Tap to unwrap”.
2. On tap: the box wiggles (300 ms), the ribbon slides off (250 ms), the lid lifts and fades (400 ms).
3. A card rises out of the box with a spring and shows “You’re Secret Santa for…” and then the giftee’s name (600 ms).
4. A short burst from the box (1 s): confetti in Berry, Star Gold and Sky plus a few extra snowflakes; then the wishes and address fade in below.
5. Later visits skip straight to the open card, with a “Replay” link.

With reduced motion turned on, the reveal becomes a single 200 ms fade to the open card: no wiggle, no rays rotation, no confetti. Build it with Motion (`motion/react`): `AnimatePresence` for the lid and card, spring transitions for the rise.

## Accessibility rules

The theme is pale, so contrast is the main risk: light blue and gold are for surfaces and decoration only, never for text.

- Text uses Midnight or Slate on white, Frost or Ice 100; links and buttons use Glacier Blue. All of these pass WCAG AA (4.5 : 1 or more; see the palette table).
- Sky, Ice 200 and Star Gold fail as text colours on white (1.3–2 : 1). Use them only for fills, borders, the snow and the star.
- Never show meaning by colour alone: “Over budget”, “Drawn”, errors always have a word or icon too.
- Every interactive element is at least 44 × 44 px and shows a visible focus ring: a 3 px Glacier Blue outline with a 2 px gap. (Changed from Sky: Sky on white is 1.92 : 1, below the 3 : 1 that WCAG 1.4.11 asks of focus indicators; Glacier is 5.23 : 1.)
- Snowfall and the reveal respect the system “reduce motion” setting, and snow has an off switch.
- The snow canvas is hidden from screen readers (`aria-hidden`); the reveal announces the giftee’s name in plain text once it appears.

## Code

Three files to drop into the Next.js app. The snowfall component has been type-checked with TypeScript in strict mode; the colours match the palette table above.

**`src/app/globals.css`** — the theme as Tailwind CSS v4 tokens, so classes like `bg-frost`, `text-midnight`, `rounded-soft` and `font-display` work everywhere.

```css
@import "tailwindcss";

@theme {
  /* surfaces */
  --color-snow: #ffffff;
  --color-frost: #f4f9fe;
  --color-ice-100: #e3f1fc;
  --color-ice-200: #c6e3f8;
  --color-sky: #7dc3ee;
  /* brand and text */
  --color-glacier: #1d6fb8;
  --color-glacier-deep: #155a96;
  --color-midnight: #0e2a47;
  --color-slate: #48627e;
  /* festive accents (decoration only) */
  --color-berry: #c62839;
  --color-star: #e9b949;
  --color-pine: #1f7a4d;

  --font-display: var(--font-fraunces), Georgia, serif;
  --font-sans: var(--font-nunito), system-ui, sans-serif;

  --radius-soft: 16px;
  --shadow-frost: 0 8px 24px rgba(29, 111, 184, 0.08);
}

body {
  background: var(--color-snow);
  color: var(--color-midnight);
  font-family: var(--font-sans);
}

:focus-visible {
  outline: 3px solid var(--color-sky);
  outline-offset: 2px;
}
```

**`src/app/layout.tsx`** — fonts and the snow behind every page.

```tsx
import { Fraunces, Nunito } from "next/font/google";
import Snowfall from "@/components/Snowfall";
import "./globals.css";

const fraunces = Fraunces({ subsets: ["latin"], weight: ["600"], variable: "--font-fraunces" });
const nunito = Nunito({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-nunito" });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${nunito.variable}`}>
      <body>
        <Snowfall />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
```

**`src/components/Snowfall.tsx`** — the snowfall.

```tsx
"use client";
import { useEffect, useRef } from "react";

type Flake = { x: number; y: number; r: number; speed: number; drift: number; phase: number; alpha: number };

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

    const make = (anywhere: boolean): Flake => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -8,
      r: 1.2 + Math.random() * 2.3,
      speed: 18 + Math.random() * 36, // pixels per second
      drift: 8 + Math.random() * 18,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.55 + Math.random() * 0.45,
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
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
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.speed * dt;
        f.phase += dt * 0.8;
        if (f.y > h + 8) Object.assign(f, make(false));
        const x = f.x + Math.sin(f.phase) * f.drift;
        // pale-blue halo so white flakes stay visible on a white page
        ctx.fillStyle = `rgba(125, 195, 238, ${f.alpha * 0.55})`;
        ctx.beginPath();
        ctx.arc(x, f.y, f.r + 0.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
        ctx.beginPath();
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(frame);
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
```

To add the “Let it snow” switch, keep a boolean in a small client component in the header, save it in `localStorage`, and pass it as `enabled`.
