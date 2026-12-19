import type { ReactNode } from "react";
import Cabin from "./Cabin";
import PineTree, { type TreeTone } from "./PineTree";
import SnowDrift from "./SnowDrift";
import Snowman from "./Snowman";

type TreeSpot = { left: string; bottom: string; h: number; tone: TreeTone; hideOnPhone?: boolean };

// Positions are percentages so the band reflows from 360px phones to 1100px desktops.
// Heights are for a 180px band and scale with the band. Big trees frame the sides; the centre stays clear for text.
const backTrees: TreeSpot[] = [
  { left: "1%", bottom: "30%", h: 60, tone: "sky" },
  { left: "11%", bottom: "33%", h: 42, tone: "sky" },
  { left: "24%", bottom: "36%", h: 30, tone: "sky", hideOnPhone: true },
  { left: "36%", bottom: "38%", h: 24, tone: "sky", hideOnPhone: true },
  { left: "62%", bottom: "38%", h: 26, tone: "sky", hideOnPhone: true },
  { left: "73%", bottom: "36%", h: 34, tone: "sky", hideOnPhone: true },
  { left: "83%", bottom: "33%", h: 46, tone: "sky" },
  { left: "93%", bottom: "30%", h: 62, tone: "sky" },
];
const midTrees: TreeSpot[] = [
  { left: "-4%", bottom: "12%", h: 112, tone: "glacier" },
  { left: "7%", bottom: "16%", h: 78, tone: "deep" },
  { left: "15%", bottom: "20%", h: 52, tone: "glacier" },
  { left: "27%", bottom: "24%", h: 40, tone: "deep", hideOnPhone: true },
  { left: "69%", bottom: "24%", h: 44, tone: "glacier", hideOnPhone: true },
  { left: "79%", bottom: "20%", h: 58, tone: "glacier" },
  { left: "86%", bottom: "15%", h: 86, tone: "deep" },
  { left: "95%", bottom: "11%", h: 118, tone: "glacier" },
];

/**
 * A band of snowy trees and drifts. Decorative and aria-hidden.
 * Put headings above the band (not on it) so art never runs into text on small phones.
 */
export default function SnowyScene({
  height = 180,
  snowman = false,
  cabin = false,
  bare = false,
  className = "",
  children,
}: {
  height?: number;
  snowman?: boolean;
  cabin?: boolean;
  /** bare: no sky gradient, for a band placed under text inside a gradient card. */
  bare?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  // Grow with the band, but not so much that a tall hero becomes a forest.
  const scale = Math.min(1.5, Math.max(0.8, height / 180));
  return (
    <div
      className={`relative isolate overflow-hidden ${bare ? "" : "bg-gradient-to-b from-ice-100 via-frost to-white"} ${className}`}
      style={{ minHeight: height }}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        {backTrees.map((t, i) => (
          <PineTree
            key={`b${i}`}
            height={Math.round(t.h * scale)}
            tone={t.tone}
            className={`absolute opacity-70 ${t.hideOnPhone ? "hidden sm:block" : ""}`}
            style={{ left: t.left, bottom: t.bottom }}
          />
        ))}
        <SnowDrift variant="back" className="absolute inset-x-0 bottom-[8%] h-[34%] w-full" />
        {midTrees.map((t, i) => (
          <PineTree
            key={`m${i}`}
            height={Math.round(t.h * scale)}
            tone={t.tone}
            className={`absolute ${t.hideOnPhone ? "hidden sm:block" : ""}`}
            style={{ left: t.left, bottom: t.bottom }}
          />
        ))}
        {cabin && <Cabin height={Math.round(44 * scale)} className="absolute bottom-[13%] left-[20%] hidden sm:block lg:left-[24%]" />}
        {snowman && <Snowman height={Math.round(Math.min(130, 104 * scale))} className="absolute bottom-[7%] right-[16%] sm:right-[20%]" />}
        <SnowDrift className="absolute inset-x-0 -bottom-px h-[26%] w-full" />
      </div>
      {children}
    </div>
  );
}
