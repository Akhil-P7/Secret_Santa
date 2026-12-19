import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

const variants: Record<ButtonVariant, string> = {
  // Top highlight fades out by mid-height, so the white label stays above 4.5:1.
  primary:
    "bg-glacier bg-[linear-gradient(180deg,rgba(255,255,255,0.12),rgba(255,255,255,0)_50%)] text-white shadow-[0_6px_16px_rgba(29,111,184,0.28)] hover:bg-glacier-deep active:translate-y-px",
  secondary: "border border-ice-200 bg-white text-glacier hover:bg-frost active:translate-y-px",
  ghost: "text-glacier hover:bg-ice-100",
  danger: "border border-berry/40 bg-white text-berry hover:bg-berry hover:text-white",
};

export function buttonClass(variant: ButtonVariant = "primary", size: "md" | "sm" = "md") {
  const sizing = size === "md" ? "min-h-12 px-6 text-[15px]" : "min-h-11 px-4 text-sm";
  return [
    "inline-flex min-w-11 select-none items-center justify-center gap-2 rounded-full font-bold leading-5 transition-colors duration-150",
    "disabled:pointer-events-none disabled:bg-ice-200 disabled:bg-none disabled:text-slate disabled:shadow-none disabled:border-transparent",
    sizing,
    variants[variant],
  ].join(" ");
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: "md" | "sm";
  loading?: boolean;
  icon?: ReactNode;
};

export default function Button({ variant, size, loading = false, icon, className = "", type = "button", children, disabled, ...props }: Props) {
  return (
    <button
      type={type}
      className={`${buttonClass(variant, size)} ${className}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Spinner /> : icon}
      {children}
    </button>
  );
}

export function Spinner({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block size-4 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none ${className}`}
    />
  );
}
