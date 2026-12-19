/** Soft rolling snow hills. Stretches to fill its box (preserveAspectRatio none). */
export default function SnowDrift({
  className,
  variant = "front",
}: {
  className?: string;
  /** front: bright white hills; back: pale ice hills that sit behind trees. */
  variant?: "front" | "back";
}) {
  if (variant === "back") {
    return (
      <svg viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true" focusable="false" className={className}>
        <path d="M0 34 Q60 10 130 28 T260 22 T400 30 L400 80 L0 80 Z" fill="var(--color-ice-100)" />
        <path d="M0 46 Q80 26 170 40 T330 34 T400 40 L400 80 L0 80 Z" fill="var(--color-frost)" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true" focusable="false" className={className}>
      <path d="M0 40 Q70 18 150 36 T300 30 T400 38 L400 80 L0 80 Z" fill="var(--color-ice-200)" opacity="0.55" />
      <path d="M0 46 Q90 24 190 42 T340 38 T400 44 L400 80 L0 80 Z" fill="#fff" />
      <path d="M0 46 Q90 24 190 42 T340 38 T400 44" fill="none" stroke="var(--color-ice-200)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
