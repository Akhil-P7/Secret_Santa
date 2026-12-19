import type { CSSProperties } from "react";

/**
 * Gift box art.
 * - logo: Glacier blue box, Star Gold ribbon and a gold star on top.
 * - reveal: white box with faint Ice lines, Berry ribbon and a Star Gold tag.
 */
export default function GiftBox({
  variant = "logo",
  size = 64,
  className,
  style,
}: {
  variant?: "logo" | "reveal";
  size?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const logo = variant === "logo";
  const box = logo ? "var(--color-glacier)" : "#fff";
  const lid = logo ? "var(--color-glacier-deep)" : "#fff";
  const ribbon = logo ? "var(--color-star)" : "var(--color-berry)";
  const edge = logo ? "none" : "var(--color-ice-200)";
  return (
    <svg viewBox="0 0 100 110" width={size} height={size * 1.1} aria-hidden="true" focusable="false" className={className} style={style}>
      {logo && (
        <path
          d="M50 2 L54.4 11.6 L64.8 12.6 L57 19.6 L59.2 30 L50 24.6 L40.8 30 L43 19.6 L35.2 12.6 L45.6 11.6 Z"
          fill="var(--color-star)"
          stroke="#fff"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      )}
      {/* bow loops */}
      <path d="M50 44 C38 26 22 30 28 42 C31 48 42 47 50 44 Z" fill={ribbon} />
      <path d="M50 44 C62 26 78 30 72 42 C69 48 58 47 50 44 Z" fill={ribbon} />
      <path d="M50 44 C44 36 33 35 33 40" fill="none" stroke="var(--color-midnight)" strokeOpacity="0.18" strokeWidth="1.5" />
      <path d="M50 44 C56 36 67 35 67 40" fill="none" stroke="var(--color-midnight)" strokeOpacity="0.18" strokeWidth="1.5" />
      {/* body */}
      <rect x="18" y="56" width="64" height="48" rx="5" fill={box} stroke={edge} strokeWidth="1.5" />
      {!logo && (
        <g stroke="var(--color-ice-200)" strokeWidth="1.2" strokeLinecap="round" fill="none">
          <path d="M30 70 v10 M25 75 h10 M26.5 71.5 l7 7 M33.5 71.5 l-7 7" />
          <path d="M70 84 v10 M65 89 h10 M66.5 85.5 l7 7 M73.5 85.5 l-7 7" />
        </g>
      )}
      <rect x="18" y="56" width="64" height="48" rx="5" fill="var(--color-midnight)" opacity={logo ? 0.08 : 0} />
      {/* lid */}
      <rect x="13" y="44" width="74" height="15" rx="4" fill={lid} stroke={edge} strokeWidth="1.5" />
      <rect x="13" y="44" width="74" height="4" rx="2" fill="#fff" opacity={logo ? 0.22 : 0} />
      {/* ribbon */}
      <rect x="44" y="44" width="12" height="60" fill={ribbon} />
      <circle cx="50" cy="44" r="5.5" fill={ribbon} />
      {!logo && (
        <g>
          <path d="M57 60 L66 62 L64.5 70 L55.5 68 Z" fill="var(--color-star)" />
          <circle cx="58.6" cy="63" r="1.2" fill="#fff" />
        </g>
      )}
    </svg>
  );
}
