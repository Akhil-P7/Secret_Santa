import type { ReactNode } from "react";

export default function Card({ children, selected = false }: { children: ReactNode; selected?: boolean }) {
  const border = selected ? "border-2 border-glacier" : "border border-ice-200";
  return <div className={`rounded-soft bg-snow p-6 shadow-frost ${border}`}>{children}</div>;
}
