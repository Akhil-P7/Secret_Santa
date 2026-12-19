import type { ReactNode } from "react";

/** Page container: mobile-first column; on desktop a centred grid of cards up to 1100px. */
export default function Screen({
  children,
  wide = false,
  className = "",
}: {
  children: ReactNode;
  /** wide: two-column card grid from 1024px. */
  wide?: boolean;
  className?: string;
}) {
  return (
    <main className={`mx-auto w-full px-4 sm:px-6 ${wide ? "max-w-[1100px]" : "max-w-[620px]"} ${className}`}>
      {children}
    </main>
  );
}

export function PageTitle({ title, subtitle, children }: { title: string; subtitle?: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-5 grid gap-1.5">
      <h1 className="font-display text-[28px] leading-[34px] font-semibold text-midnight">{title}</h1>
      {subtitle && <p className="text-slate">{subtitle}</p>}
      {children}
    </div>
  );
}

export function SectionTitle({ children, icon, id }: { children: ReactNode; icon?: ReactNode; id?: string }) {
  return (
    <h2 id={id} className="flex items-center gap-2 font-display text-xl leading-7 font-semibold text-midnight">
      {icon}
      {children}
    </h2>
  );
}
