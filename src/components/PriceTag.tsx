export default function PriceTag({ amount, budget }: { amount: number; budget?: number }) {
  const over = budget !== undefined && amount > budget;
  return (
    <span className={`font-bold tabular-nums ${over ? "text-berry" : "text-midnight"}`}>
      ₹{amount.toLocaleString("en-IN")}{over && " · Over budget"}
    </span>
  );
}
