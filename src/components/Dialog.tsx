"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import Button, { type ButtonVariant } from "./Button";

/**
 * Confirm dialog on the native <dialog> element: focus is trapped, Escape closes it,
 * and focus returns to the button that opened it.
 */
export default function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  cancelLabel = "Cancel",
  confirmVariant = "primary",
  busy = false,
  error,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  confirmVariant?: ButtonVariant;
  busy?: boolean;
  error?: string | null;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const bodyId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={bodyId}
      onCancel={e => {
        e.preventDefault();
        if (!busy) onClose();
      }}
      onClick={e => {
        if (e.target === ref.current && !busy) onClose();
      }}
      className="m-auto w-[min(92vw,440px)] rounded-[22px] border border-ice-200 bg-white p-0 text-midnight shadow-frost-lg backdrop:bg-midnight/35 backdrop:backdrop-blur-[2px]"
    >
      <div className="p-6">
        <h2 id={titleId} className="font-display text-xl leading-7 font-semibold">
          {title}
        </h2>
        <div id={bodyId} className="mt-3 grid gap-2 text-slate">
          {children}
        </div>
        {error && (
          <p role="alert" className="mt-4 rounded-2xl bg-berry/8 px-4 py-3 text-sm font-bold text-berry">
            {error}
          </p>
        )}
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            {cancelLabel}
          </Button>
          <Button variant={confirmVariant} onClick={onConfirm} loading={busy}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
