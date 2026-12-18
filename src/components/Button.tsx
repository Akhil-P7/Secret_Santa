import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" };

export function buttonClass(variant: Props["variant"] = "primary") {
  const colors = variant === "primary"
    ? "bg-glacier text-white hover:bg-glacier-deep"
    : "border-[1.5px] border-ice-200 bg-white text-glacier hover:bg-frost";
  return `inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl px-5 py-2 text-[15px] font-bold disabled:bg-ice-200 disabled:text-slate ${colors}`;
}

export default function Button({ variant, className = "", type = "button", ...props }: Props) {
  return <button type={type} className={`${buttonClass(variant)} ${className}`} {...props} />;
}
