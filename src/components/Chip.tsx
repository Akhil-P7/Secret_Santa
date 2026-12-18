import type { ReactNode } from "react";

const colors = { Open: "bg-ice-100 text-glacier-deep", Drawn: "bg-glacier text-white", Revealed: "bg-star text-midnight" };

export default function Chip({ status = "Open", children }: { status?: keyof typeof colors; children?: ReactNode }) {
  return <span className={`inline-flex rounded-full px-3 py-1 text-sm font-bold ${colors[status]}`}>{children ?? status}</span>;
}
