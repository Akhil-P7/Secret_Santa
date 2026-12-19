"use client";

import { Clock } from "lucide-react";
import { formatDateTime, formatDuration } from "@/lib/format";
import { useNow } from "@/lib/hooks";

/** "Locks in 2 days 4 hours" with the exact time for screen readers and on hover. */
export default function Countdown({
  to,
  prefix = "Locks in",
  done = "Locking now",
  className = "",
}: {
  to: string;
  prefix?: string;
  done?: string;
  className?: string;
}) {
  const now = useNow(30_000);
  const ms = Date.parse(to) - now;
  return (
    <span className={`inline-flex items-center gap-1.5 text-slate ${className}`}>
      <Clock aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.75} />
      <time dateTime={to} title={formatDateTime(to)} suppressHydrationWarning>
        {ms > 0 ? `${prefix} ${formatDuration(ms)}` : done}
      </time>
    </span>
  );
}
