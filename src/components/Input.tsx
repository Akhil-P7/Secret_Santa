"use client";

import { useId, type InputHTMLAttributes } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string };

export default function Input({ label, error, id, className = "", "aria-describedby": hint, ...props }: Props) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const description = [hint, error && `${inputId}-error`].filter(Boolean).join(" ");
  return (
    <div className="grid gap-1.5">
      <label htmlFor={inputId} className="text-[15px] font-bold">{label}</label>
      <input {...props} id={inputId} aria-invalid={error ? true : undefined} aria-describedby={description || undefined}
        className={`min-h-11 rounded-xl border-[1.5px] bg-snow px-3 focus:border-glacier ${error ? "border-berry" : "border-ice-200"} ${className}`} />
      {error && <p id={`${inputId}-error`} className="text-sm text-berry">{error}</p>}
    </div>
  );
}
