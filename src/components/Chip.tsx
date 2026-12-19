import { Gift, PartyPopper, Snowflake } from "lucide-react";
import type { ReactNode } from "react";
import type { GroupStatus } from "@/lib/types";

const styles: Record<GroupStatus, { cls: string; label: string; Icon: typeof Gift }> = {
  OPEN: { cls: "bg-ice-100 text-glacier-deep", label: "Open", Icon: Snowflake },
  DRAWN: { cls: "bg-glacier text-white", label: "Drawn", Icon: Gift },
  REVEALED: { cls: "bg-star text-midnight", label: "Revealed", Icon: PartyPopper },
};

/** Group status chip. The word always carries the meaning; colour and icon only support it. */
export function StatusChip({ status, className = "" }: { status: GroupStatus; className?: string }) {
  const { cls, label, Icon } = styles[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-bold leading-[18px] ${cls} ${className}`}>
      <Icon aria-hidden="true" className="size-3.5" strokeWidth={2.25} />
      {label}
    </span>
  );
}

/** Neutral soft chip (Ice 100 with Deep Glacier text). */
export default function Chip({ children, icon, className = "" }: { children: ReactNode; icon?: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full bg-ice-100 px-3 py-1 text-[13px] font-bold leading-[18px] text-glacier-deep ${className}`}>
      {icon}
      {children}
    </span>
  );
}
