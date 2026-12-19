"use client";

import { CloudSnow, RefreshCw } from "lucide-react";
import type { ReactNode } from "react";
import { friendlyMessage, type ErrorContext } from "@/lib/errors";
import Button from "./Button";
import { GiftBox } from "./art";

/** A snowy skeleton block: Ice fill with a slow white sheen (static with reduced motion). */
export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`relative overflow-hidden rounded-2xl bg-ice-100 ${className}`}>
      <div className="absolute inset-0 animate-sheen bg-gradient-to-r from-transparent via-white/70 to-transparent motion-reduce:hidden" />
    </div>
  );
}

/** Loading placeholder shaped like a stack of cards. */
export function CardsSkeleton({ cards = 2, label = "Loading" }: { cards?: number; label?: string }) {
  return (
    <div role="status" aria-live="polite" className="grid gap-4">
      <span className="sr-only">{label}…</span>
      {Array.from({ length: cards }, (_, i) => (
        <div key={i} className="frosted grid gap-3 p-5 sm:p-6">
          <Skeleton className="h-6 w-2/5" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-4 w-3/5" />
          <Skeleton className="mt-2 h-12 w-40 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  children,
  action,
  art,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  art?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-4 px-2 py-4 text-center sm:flex-row sm:items-center sm:text-left">
      <div className="grid size-24 shrink-0 place-items-center rounded-full bg-ice-100">{art ?? <GiftBox variant="reveal" size={56} />}</div>
      <div className="grid gap-1.5">
        <h3 className="text-[17px] font-bold">{title}</h3>
        {children && <div className="text-slate">{children}</div>}
        {action && <div className="mt-2 flex justify-center sm:justify-start">{action}</div>}
      </div>
    </div>
  );
}

export function ErrorState({
  error,
  onRetry,
  context,
  title = "That didn't work",
}: {
  error: unknown;
  onRetry?: () => void;
  context?: ErrorContext;
  title?: string;
}) {
  return (
    <div role="alert" className="frosted flex flex-col items-center gap-3 p-6 text-center">
      <div className="grid size-16 place-items-center rounded-full bg-ice-100 text-glacier">
        <CloudSnow aria-hidden="true" className="size-8" strokeWidth={1.75} />
      </div>
      <h2 className="font-display text-xl font-semibold">{title}</h2>
      <p className="max-w-sm text-slate">{friendlyMessage(error, context)}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry} icon={<RefreshCw aria-hidden="true" className="size-4" />}>
          Try again
        </Button>
      )}
    </div>
  );
}

/** Inline error under a form or button. */
export function InlineError({ error, context }: { error: unknown; context?: ErrorContext }) {
  if (!error) return null;
  return (
    <p role="alert" className="rounded-2xl bg-berry/8 px-4 py-3 text-sm font-bold text-berry">
      <span aria-hidden="true">⚠ </span>
      {friendlyMessage(error, context)}
    </p>
  );
}
