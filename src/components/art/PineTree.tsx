import type { CSSProperties } from "react";

export type TreeTone = "deep" | "glacier" | "sky" | "midnight";

const fills: Record<TreeTone, string> = {
  deep: "var(--color-glacier-deep)",
  glacier: "var(--color-glacier)",
  sky: "var(--color-sky)",
  midnight: "var(--color-midnight)",
};

/** One tier: a triangle with a scalloped snow cap and a snowy lower edge. */
function Tier({ apex, base, half, fill }: { apex: number; base: number; half: number; fill: string }) {
  const capY = apex + (base - apex) * 0.38;
  const capHalf = half * 0.38;
  const l = 30 - capHalf;
  const r = 30 + capHalf;
  const third = (r - l) / 3;
  return (
    <g>
      <polygon points={`30,${apex} ${30 + half},${base} ${30 - half},${base}`} fill={fill} />
      {/* right-side shade for a little volume */}
      <polygon points={`30,${apex} ${30 + half},${base} 30,${base}`} fill="var(--color-midnight)" opacity="0.14" />
      <path
        d={`M30 ${apex} L${r} ${capY} Q${r - third / 2} ${capY + 3.5} ${r - third} ${capY + 0.5} Q${30} ${capY + 4} ${l + third} ${capY + 0.5} Q${l + third / 2} ${capY + 3.5} ${l} ${capY} Z`}
        fill="#fff"
      />
      <path
        d={`M${30 - half} ${base} Q${30 - half * 0.6} ${base - 4.5} ${30 - half * 0.25} ${base - 1.5} Q30 ${base - 5} ${30 + half * 0.3} ${base - 1.5} Q${30 + half * 0.65} ${base - 4} ${30 + half} ${base} Z`}
        fill="#fff"
        opacity="0.92"
      />
    </g>
  );
}

/** A snowy pine. Decorative only, so it is hidden from screen readers. */
export default function PineTree({
  height = 80,
  tone = "glacier",
  className,
  style,
}: {
  height?: number;
  tone?: TreeTone;
  className?: string;
  style?: CSSProperties;
}) {
  const fill = fills[tone];
  return (
    <svg
      viewBox="0 0 60 100"
      height={height}
      width={height * 0.6}
      aria-hidden="true"
      focusable="false"
      className={className}
      style={style}
    >
      <rect x="26.5" y="84" width="7" height="13" rx="1.5" fill="var(--color-slate)" />
      <Tier apex={44} base={88} half={29} fill={fill} />
      <Tier apex={22} base={62} half={23} fill={fill} />
      <Tier apex={3} base={38} half={16} fill={fill} />
    </svg>
  );
}
