import type { ElementType, ReactNode } from "react";

/** Frosted card: translucent white, blur, Ice border, soft blue shadow, 22px corners. */
export default function Card({
  children,
  selected = false,
  className = "",
  as: Tag = "div",
  ...rest
}: {
  children: ReactNode;
  selected?: boolean;
  className?: string;
  as?: ElementType;
} & Record<string, unknown>) {
  const ring = selected ? "outline outline-2 -outline-offset-1 outline-glacier" : "";
  return (
    <Tag className={`frosted p-5 sm:p-6 ${ring} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
