import { initials } from "@/lib/format";

/** Initials in an Ice 100 circle with Deep Glacier text (7.16:1 on white; passes on Ice 100 too). */
export default function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="grid shrink-0 place-items-center rounded-full bg-ice-100 font-bold text-glacier-deep ring-1 ring-ice-200"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
    >
      {initials(name)}
    </span>
  );
}
