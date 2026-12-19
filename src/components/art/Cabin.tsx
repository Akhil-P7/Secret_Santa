import type { CSSProperties } from "react";

/** A little snowed-in cabin with warm Star Gold windows. Decorative. */
export default function Cabin({ height = 56, className, style }: { height?: number; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 100 70" height={height} width={(height * 100) / 70} aria-hidden="true" focusable="false" className={className} style={style}>
      <rect x="66" y="10" width="9" height="20" fill="var(--color-slate)" />
      <rect x="64" y="7" width="13" height="5" rx="2" fill="#fff" />
      <rect x="14" y="32" width="72" height="34" fill="var(--color-slate)" />
      <path d="M14 40 H86 M14 48 H86 M14 56 H86" stroke="var(--color-midnight)" strokeOpacity="0.25" strokeWidth="1" />
      {/* roof with snow */}
      <path d="M6 36 L50 12 L94 36 Z" fill="var(--color-midnight)" />
      <path d="M2 38 Q10 30 18 31 L50 10 L82 31 Q92 30 98 38 Q90 35 84 37 Q74 33 66 36 Q56 32 48 36 Q38 32 30 36 Q20 33 14 37 Q8 35 2 38 Z" fill="#fff" />
      {/* windows and door */}
      <rect x="22" y="44" width="14" height="12" rx="1.5" fill="var(--color-star)" />
      <rect x="64" y="44" width="14" height="12" rx="1.5" fill="var(--color-star)" />
      <path d="M29 44 V56 M22 50 H36 M71 44 V56 M64 50 H78" stroke="var(--color-slate)" strokeWidth="1.5" />
      <rect x="43" y="46" width="14" height="20" rx="1.5" fill="var(--color-midnight)" />
      <circle cx="54" cy="57" r="1" fill="var(--color-star)" />
      <ellipse cx="50" cy="67" rx="50" ry="4" fill="#fff" />
    </svg>
  );
}
