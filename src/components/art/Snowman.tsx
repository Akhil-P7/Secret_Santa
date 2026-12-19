import type { CSSProperties } from "react";

/** A friendly snowman with a Berry scarf, holding a small Glacier gift. Decorative. */
export default function Snowman({ height = 120, className, style }: { height?: number; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 120 140" height={height} width={(height * 120) / 140} aria-hidden="true" focusable="false" className={className} style={style}>
      {/* stick arms */}
      <path d="M38 80 L14 66 M20 70 L13 74" stroke="var(--color-slate)" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M82 80 L98 66" stroke="var(--color-slate)" strokeWidth="3" strokeLinecap="round" fill="none" />
      {/* body */}
      <ellipse cx="60" cy="116" rx="32" ry="22" fill="#fff" stroke="var(--color-ice-200)" strokeWidth="1.5" />
      <path d="M76 100 Q92 112 80 132" fill="none" stroke="var(--color-ice-100)" strokeWidth="6" strokeLinecap="round" />
      <circle cx="60" cy="78" r="23" fill="#fff" stroke="var(--color-ice-200)" strokeWidth="1.5" />
      <circle cx="60" cy="84" r="2.6" fill="var(--color-midnight)" />
      <circle cx="60" cy="94" r="2.6" fill="var(--color-midnight)" />
      <circle cx="60" cy="106" r="2.6" fill="var(--color-midnight)" />
      {/* head */}
      <circle cx="60" cy="42" r="18" fill="#fff" stroke="var(--color-ice-200)" strokeWidth="1.5" />
      <circle cx="53.5" cy="39" r="2.2" fill="var(--color-midnight)" />
      <circle cx="66.5" cy="39" r="2.2" fill="var(--color-midnight)" />
      <path d="M60 44 L74 47 L60 48.5 Z" fill="var(--color-star)" />
      <path d="M53 52 Q60 56 67 52" fill="none" stroke="var(--color-midnight)" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="49" cy="47" r="2.6" fill="var(--color-berry)" opacity="0.18" />
      <circle cx="71" cy="47" r="2.6" fill="var(--color-berry)" opacity="0.18" />
      {/* hat */}
      <rect x="40" y="24" width="40" height="5" rx="2.5" fill="var(--color-midnight)" />
      <rect x="46" y="4" width="28" height="22" rx="3" fill="var(--color-midnight)" />
      <rect x="46" y="18" width="28" height="5" fill="var(--color-glacier)" />
      {/* scarf */}
      <path d="M42 58 Q60 68 78 58 L78 65 Q60 75 42 65 Z" fill="var(--color-berry)" />
      <path d="M68 64 L74 86 L65 87 L62 66 Z" fill="var(--color-berry)" />
      <path d="M66 80 L74 82 M65 84 L73 86" stroke="#fff" strokeOpacity="0.5" strokeWidth="1.2" />
      {/* the small gift in the right hand */}
      <g transform="translate(92 48)">
        <rect x="0" y="8" width="20" height="16" rx="2" fill="var(--color-glacier)" />
        <rect x="-1.5" y="4" width="23" height="6" rx="1.5" fill="var(--color-glacier-deep)" />
        <rect x="8" y="4" width="4" height="20" fill="var(--color-star)" />
        <path d="M10 4 C6 -2 1 0 3 3 Z M10 4 C14 -2 19 0 17 3 Z" fill="var(--color-star)" />
      </g>
    </svg>
  );
}
