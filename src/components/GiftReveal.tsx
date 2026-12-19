"use client";

import { AnimatePresence, motion, useAnimate, useReducedMotion } from "motion/react";
import { RotateCcw, Star } from "lucide-react";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import Button from "./Button";

type Phase = "closed" | "opening" | "open";

const CONFETTI = ["var(--color-berry)", "var(--color-star)", "var(--color-sky)"];

/** Deterministic pseudo-random numbers so the burst looks the same on replay. */
function pieces(count: number) {
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  return Array.from({ length: count }, (_, i) => {
    const angle = rnd() * Math.PI * 2;
    const dist = 90 + rnd() * 120;
    const snow = i % 5 === 0;
    return {
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist * 0.75 - 50,
      rotate: rnd() * 540 - 270,
      w: snow ? 7 : 6 + rnd() * 5,
      h: snow ? 7 : 9 + rnd() * 6,
      color: snow ? "#fff" : CONFETTI[i % CONFETTI.length],
      round: snow,
      delay: rnd() * 0.12,
    };
  });
}

/** Soft light rays: a slowly rotating conic gradient, faded out at the edges. */
function Rays({ strong }: { strong: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute top-1/2 left-1/2 -z-10 size-[560px] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-500 ${strong ? "opacity-100" : "opacity-70"}`}
      style={{
        maskImage: "radial-gradient(circle, #000 18%, transparent 68%)",
        WebkitMaskImage: "radial-gradient(circle, #000 18%, transparent 68%)",
      }}
    >
      <div
        className="size-full animate-rays rounded-full"
        style={{
          background:
            "repeating-conic-gradient(from 0deg, rgb(255 255 255 / 0.95) 0deg 9deg, rgb(227 241 252 / 0.9) 9deg 18deg)",
        }}
      />
    </div>
  );
}

/** The white reveal box, drawn in parts so the ribbon and lid can move on their own. */
function Box() {
  return (
    <svg viewBox="0 0 200 190" className="h-auto w-[200px] overflow-visible" aria-hidden="true" focusable="false">
      {/* body */}
      <g>
        <rect x="36" y="88" width="128" height="96" rx="10" fill="#fff" stroke="var(--color-ice-200)" strokeWidth="2" />
        <g stroke="var(--color-ice-200)" strokeWidth="2" strokeLinecap="round" fill="none">
          <path d="M60 116 v16 M52 124 h16 M54.5 118.5 l11 11 M65.5 118.5 l-11 11" />
          <path d="M140 148 v16 M132 156 h16 M134.5 150.5 l11 11 M145.5 150.5 l-11 11" />
        </g>
        <rect x="36" y="88" width="128" height="14" fill="var(--color-ice-100)" opacity="0.7" />
      </g>
      {/* ribbon band and bow: slides off first */}
      <g className="gr-ribbon">
        <rect x="90" y="88" width="20" height="96" fill="var(--color-berry)" />
        <path d="M70 152 L80 160 L72 164 Z" fill="var(--color-star)" />
      </g>
      {/* lid: lifts and fades */}
      <g className="gr-lid" style={{ transformOrigin: "100px 80px", transformBox: "view-box" }}>
        <rect x="26" y="64" width="148" height="30" rx="8" fill="#fff" stroke="var(--color-ice-200)" strokeWidth="2" />
        <rect x="90" y="64" width="20" height="30" fill="var(--color-berry)" />
        <g className="gr-bow">
          <path d="M100 64 C78 30 46 38 58 60 C64 70 84 68 100 64 Z" fill="var(--color-berry)" />
          <path d="M100 64 C122 30 154 38 142 60 C136 70 116 68 100 64 Z" fill="var(--color-berry)" />
          <path d="M100 64 C88 48 70 46 68 54" fill="none" stroke="#000" strokeOpacity="0.15" strokeWidth="2" />
          <path d="M100 64 C112 48 130 46 132 54" fill="none" stroke="#000" strokeOpacity="0.15" strokeWidth="2" />
          <circle cx="100" cy="63" r="9" fill="var(--color-berry)" />
        </g>
      </g>
    </svg>
  );
}

function OpenBox() {
  return (
    <svg viewBox="0 0 200 110" className="h-auto w-[200px]" aria-hidden="true" focusable="false">
      <path d="M36 14 L24 0 H176 L164 14 Z" fill="var(--color-ice-100)" stroke="var(--color-ice-200)" strokeWidth="2" strokeLinejoin="round" />
      <rect x="36" y="12" width="128" height="96" rx="10" fill="#fff" stroke="var(--color-ice-200)" strokeWidth="2" />
      <rect x="90" y="12" width="20" height="96" fill="var(--color-berry)" />
      <g stroke="var(--color-ice-200)" strokeWidth="2" strokeLinecap="round" fill="none">
        <path d="M60 40 v16 M52 48 h16 M54.5 42.5 l11 11 M65.5 42.5 l-11 11" />
        <path d="M140 72 v16 M132 80 h16 M134.5 74.5 l11 11 M145.5 74.5 l-11 11" />
      </g>
    </svg>
  );
}

/**
 * Gift-unwrap reveal (docs/theme.md, Motion). Tap: wiggle 300 ms, ribbon off 250 ms, lid lifts 400 ms,
 * card rises with a spring (600 ms), 1 s confetti burst (20 pieces, CSS keyframes). Later visits start open, with Replay.
 * Reduced motion: one 200 ms fade to the open card.
 */
export default function GiftReveal({
  name,
  storageKey,
  onRevealed,
  lead = "You're Secret Santa for…",
}: {
  name: string;
  /** Remembers that this person already unwrapped, so later visits start open. */
  storageKey: string;
  /** `animated` is false when the box was already open or opened without motion. */
  onRevealed?: (animated: boolean) => void;
  lead?: string;
}) {
  const reduce = useReducedMotion() ?? false;
  const [phase, setPhase] = useState<Phase | null>(null);
  const [burst, setBurst] = useState(0);
  const [scope, animate] = useAnimate();
  const confetti = useMemo(() => pieces(20), []);

  useEffect(() => {
    let seen = false;
    try {
      seen = localStorage.getItem(storageKey) === "1";
    } catch {
      // ignore
    }
    setPhase(seen ? "open" : "closed");
    if (seen) onRevealed?.(false);
    // onRevealed is a callback from the parent; run this once per key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  function remember() {
    try {
      localStorage.setItem(storageKey, "1");
    } catch {
      // ignore
    }
  }

  async function unwrap() {
    if (phase !== "closed") return;
    if (reduce) {
      setPhase("open");
      remember();
      onRevealed?.(false);
      return;
    }
    setPhase("opening");
    await animate(".gr-box", { rotate: [0, -5, 5, -3, 3, 0] }, { duration: 0.3, ease: "easeInOut" });
    await animate(".gr-ribbon", { x: 70, y: -24, rotate: 18, opacity: 0 }, { duration: 0.25, ease: "easeIn" });
    await animate(".gr-lid", { y: -80, rotate: -14, opacity: 0 }, { duration: 0.4, ease: "easeOut" });
    setPhase("open");
    setBurst(b => b + 1);
    remember();
    onRevealed?.(true);
  }

  function replay() {
    setPhase("closed");
  }

  if (phase === null) return <div className="h-[340px]" aria-hidden="true" />;

  return (
    <div ref={scope} className="relative isolate flex min-h-[340px] flex-col items-center justify-center pt-4">
      <Rays strong={phase === "open"} />

      {/* Announced once, in plain text, when the name appears. */}
      <p aria-live="polite" className="sr-only">
        {phase === "open" ? `${lead.replace("…", "")} ${name}.` : ""}
      </p>

      <AnimatePresence mode="wait" initial={false}>
        {phase !== "open" ? (
          <motion.div
            key="closed"
            className="flex flex-col items-center gap-4"
            exit={{ opacity: 0, transition: { duration: reduce ? 0 : 0.15 } }}
          >
            <button
              type="button"
              onClick={unwrap}
              disabled={phase === "opening"}
              aria-label="Tap to unwrap your giftee"
              className="gr-box grid cursor-pointer place-items-center rounded-[28px] p-3 transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:cursor-default"
            >
              <Box />
            </button>
            <p className="rounded-full bg-white/90 px-4 py-2 text-[15px] font-bold text-glacier-deep shadow-frost">
              {phase === "opening" ? "Unwrapping…" : "Tap to unwrap"}
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="open"
            className="relative flex flex-col items-center"
            initial={reduce ? { opacity: 0 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
          >
            <motion.div
              className="relative z-10 w-[min(84vw,320px)] rounded-[22px] border border-ice-200 bg-white px-6 pt-5 pb-6 text-center shadow-frost-lg"
              initial={reduce ? false : { y: 90, scale: 0.9, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 170, damping: 16, mass: 0.9, duration: 0.6 }}
            >
              <p className="font-display text-lg leading-6 font-semibold text-slate">{lead}</p>
              <Star aria-hidden="true" className="mx-auto my-1.5 size-5 fill-star text-star" />
              <motion.p
                className="font-display text-[40px] leading-[44px] font-semibold break-words text-midnight"
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: reduce ? 0 : 0.3, duration: 0.3 }}
              >
                {name}!
              </motion.p>
            </motion.div>
            <div className="-mt-6">
              <OpenBox />
            </div>
            {!reduce && burst > 0 && (
              <div key={burst} aria-hidden="true" className="pointer-events-none absolute top-[45%] left-1/2 z-20">
                {confetti.map((p, i) => (
                  // CSS keyframes (transform and opacity only) run on the compositor, so a busy main
                  // thread can't stall the burst on slower phones.
                  <span
                    key={i}
                    className="confetti absolute block"
                    style={
                      {
                        width: p.w,
                        height: p.h,
                        background: p.color,
                        borderRadius: p.round ? 999 : 2,
                        boxShadow: p.round ? "0 0 0 1.5px var(--color-sky)" : undefined,
                        "--x": `${p.x.toFixed(1)}px`,
                        "--y": `${p.y.toFixed(1)}px`,
                        "--r": `${p.rotate.toFixed(0)}deg`,
                        animationDelay: `${(p.delay * 1000).toFixed(0)}ms`,
                      } as CSSProperties
                    }
                  />
                ))}
              </div>
            )}
            <Button variant="secondary" size="sm" onClick={replay} className="mt-3" icon={<RotateCcw aria-hidden="true" className="size-4" />}>
              Replay
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
