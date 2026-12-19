"use client";

import { ChevronDown } from "lucide-react";
import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";

const control =
  "w-full rounded-2xl border-[1.5px] bg-white px-4 text-base text-midnight placeholder:text-slate/80 transition-colors duration-150 focus:border-glacier focus:outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-glacier";

type FieldProps = {
  label: string;
  hint?: ReactNode;
  error?: string;
  counter?: { value: number; max: number };
  optional?: boolean;
};

function FieldShell({
  id,
  label,
  hint,
  error,
  counter,
  optional,
  children,
}: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-[15px] font-bold leading-5 text-midnight">
        {label}
        {optional && <span className="font-normal text-slate"> (optional)</span>}
      </label>
      {children}
      {(hint || counter || error) && (
        <div className="flex items-start justify-between gap-3 text-[13px] leading-[18px]">
          <div className="grid gap-0.5">
            {error && (
              <p id={`${id}-error`} className="font-bold text-berry">
                <span aria-hidden="true">⚠ </span>
                {error}
              </p>
            )}
            {hint && (
              <p id={`${id}-hint`} className="text-slate">
                {hint}
              </p>
            )}
          </div>
          {counter && (
            <p className={`shrink-0 tabular ${counter.value > counter.max ? "font-bold text-berry" : "text-slate"}`} aria-live="polite">
              {counter.value}/{counter.max}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function describedBy(id: string, hint: unknown, error: unknown) {
  return [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(" ") || undefined;
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & FieldProps & { prefix?: string };

const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, counter, optional, prefix, id, className = "", ...props },
  ref,
) {
  const generated = useId();
  const inputId = id ?? generated;
  const border = error ? "border-berry" : "border-ice-200";
  return (
    <FieldShell id={inputId} label={label} hint={hint} error={error} counter={counter} optional={optional}>
      <div className="relative">
        {prefix && (
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-4 flex items-center font-bold text-slate">
            {prefix}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(inputId, hint, error)}
          className={`${control} min-h-12 ${border} ${prefix ? "pl-9" : ""} ${className}`}
          {...props}
        />
      </div>
    </FieldShell>
  );
});

export default Input;

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & Omit<FieldProps, "counter">;

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, hint, error, optional, id, className = "", children, ...props },
  ref,
) {
  const generated = useId();
  const selectId = id ?? generated;
  const border = error ? "border-berry" : "border-ice-200";
  return (
    <FieldShell id={selectId} label={label} hint={hint} error={error} optional={optional}>
      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(selectId, hint, error)}
          className={`${control} min-h-12 cursor-pointer appearance-none pr-10 ${border} ${className}`}
          {...props}
        >
          {children}
        </select>
        <ChevronDown aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-3.5 my-auto size-5 text-slate" />
      </div>
    </FieldShell>
  );
});

type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & FieldProps;

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  { label, hint, error, counter, optional, id, className = "", rows = 3, ...props },
  ref,
) {
  const generated = useId();
  const inputId = id ?? generated;
  const border = error ? "border-berry" : "border-ice-200";
  return (
    <FieldShell id={inputId} label={label} hint={hint} error={error} counter={counter} optional={optional}>
      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(inputId, hint, error)}
        className={`${control} resize-y py-3 ${border} ${className}`}
        {...props}
      />
    </FieldShell>
  );
});
