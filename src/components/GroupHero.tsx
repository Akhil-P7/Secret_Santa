import { CalendarHeart, Package, Users, Wallet } from "lucide-react";
import type { ReactNode } from "react";
import { formatDate, formatInr, formatRange } from "@/lib/format";
import type { Group } from "@/lib/types";
import { StatusChip } from "./Chip";
import Countdown from "./Countdown";
import { SnowyScene } from "./art";

/** Illustrated group header: name, one group-level status chip and the next date that matters. */
export default function GroupHero({ group, children }: { group: Group; children?: ReactNode }) {
  return (
    <section aria-labelledby="group-title" className="frosted overflow-hidden !bg-gradient-to-b from-ice-100 via-frost to-white !p-0">
      <div className="relative px-5 pt-5 sm:px-8 sm:pt-7">
          <div className="flex flex-wrap items-center gap-2">
            <StatusChip status={group.status} />
            {group.isOrganiser && (
              <span className="inline-flex items-center rounded-full bg-white/90 px-3 py-1 text-[13px] leading-[18px] font-bold text-glacier-deep ring-1 ring-ice-200">
                You&apos;re the organiser
              </span>
            )}
          </div>
          <h1 id="group-title" className="mt-3 max-w-[18ch] font-display text-[28px] leading-[34px] font-semibold text-midnight sm:text-[34px] sm:leading-10">
            {group.name}
          </h1>
          <p className="mt-1 text-[15px] font-bold">
            {group.status === "OPEN" && <Countdown to={group.lockAt} className="!text-midnight" />}
            {group.status === "DRAWN" && (
              <span className="inline-flex items-center gap-1.5">
                <CalendarHeart aria-hidden="true" className="size-4" strokeWidth={1.75} />
                Reveal day: {formatDate(group.revealAt)}
              </span>
            )}
            {group.status === "REVEALED" && "Reveal day is here!"}
          </p>
      </div>
      <SnowyScene bare height={120} snowman cabin className="-mt-3" />
      <ul className="flex flex-wrap gap-x-5 gap-y-2 border-t border-ice-200 bg-white/70 px-5 py-3 text-[15px] text-slate sm:px-8">
        <li className="inline-flex items-center gap-1.5">
          <Wallet aria-hidden="true" className="size-4 text-glacier" strokeWidth={1.75} />
          {group.budgetInr != null ? (
            <span>
              Budget <strong className="text-midnight tabular">{formatInr(group.budgetInr)}</strong>
            </span>
          ) : (
            <span>
              Budget range <strong className="text-midnight tabular">{formatRange(group.budgetMinInr, group.budgetMaxInr)}</strong>
            </span>
          )}
        </li>
        <li className="inline-flex items-center gap-1.5">
          {group.exchangeMode === "SHIP" ? (
            <Package aria-hidden="true" className="size-4 text-glacier" strokeWidth={1.75} />
          ) : (
            <Users aria-hidden="true" className="size-4 text-glacier" strokeWidth={1.75} />
          )}
          {group.exchangeMode === "SHIP" ? "Gifts are shipped" : "Gifts swapped in person"}
        </li>
      </ul>
      {children}
    </section>
  );
}
