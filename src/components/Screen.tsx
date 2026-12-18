import type { ReactNode } from "react";
import Card from "./Card";

export default function Screen({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main>
      <h1 className="mb-5 font-display text-[28px] leading-tight">{title}</h1>
      <Card>{children}</Card>
    </main>
  );
}
