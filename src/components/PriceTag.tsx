import { formatInr } from "@/lib/format";

/** Rupee price in tabular numbers; over budget adds a word, not just a colour. */
export default function PriceTag({ amount, budget, className = "" }: { amount: number; budget?: number | null; className?: string }) {
  const over = budget != null && amount > budget;
  return (
    <span className={`font-bold tabular ${over ? "text-berry" : "text-midnight"} ${className}`}>
      {formatInr(amount)}
      {over && <span className="ml-1.5 text-[13px]">· Over budget</span>}
    </span>
  );
}
