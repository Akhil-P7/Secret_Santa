"use client";

import { Check, Lock } from "lucide-react";
import { useId, useState } from "react";
import { api } from "@/lib/api";
import { friendlyMessage } from "@/lib/errors";
import { formatInr, formatRange } from "@/lib/format";
import { useApi } from "@/lib/hooks";
import type { Group } from "@/lib/types";
import Button from "./Button";
import Card from "./Card";
import Input from "./Input";
import { Skeleton } from "./States";

/** Up to four friendly amounts inside the range, rounded to ₹50 / ₹100. */
export function quickAmounts(min: number, max: number) {
  const step = max - min >= 1000 ? 100 : 50;
  const round = (v: number) => Math.min(max, Math.max(min, Math.round(v / step) * step));
  const raw = [min, min + (max - min) / 3, min + ((max - min) * 2) / 3, max].map(round);
  return [...new Set(raw)];
}

export default function BudgetVote({ group }: { group: Group }) {
  const summary = useApi(`budget:${group.id}`, () => api.getBudgetSummary({ groupId: group.id }));
  const chips = quickAmounts(group.budgetMinInr, group.budgetMaxInr);
  const [choice, setChoice] = useState<number | "custom" | null>(null);
  const [custom, setCustom] = useState<string | null>(null);
  const [state, setState] = useState<{ busy: boolean; error: string | null; saved: boolean }>({ busy: false, error: null, saved: false });
  const legendId = useId();

  const s = summary.data;
  const myVote = s && "myVote" in s ? s.myVote : null;
  const selected = choice ?? (myVote != null ? (chips.includes(myVote) ? myVote : "custom") : null);
  // Until the user types, the custom box shows their saved vote if it isn't one of the chips.
  const customValue = custom ?? (myVote != null && !chips.includes(myVote) ? String(myVote) : "");
  const amount = selected === "custom" ? Number(customValue) : selected;
  const customError =
    selected === "custom" && customValue !== "" && (!Number.isInteger(amount) || (amount as number) < group.budgetMinInr || (amount as number) > group.budgetMaxInr)
      ? `Choose an amount from ${formatRange(group.budgetMinInr, group.budgetMaxInr)}.`
      : undefined;

  async function save() {
    if (amount == null || customError || !Number.isInteger(amount)) return;
    setState({ busy: true, error: null, saved: false });
    try {
      await api.castBudgetVote({ groupId: group.id, amount });
      setState({ busy: false, error: null, saved: true });
      summary.reload();
    } catch (e) {
      setState({ busy: false, error: friendlyMessage(e), saved: false });
    }
  }

  if (s && "budgetInr" in s) {
    return (
      <Card id="budget" className="grid gap-2 scroll-mt-24">
        <h2 className="font-display text-xl leading-7 font-semibold">Group budget</h2>
        <p className="text-slate">
          Votes are closed. The budget is <strong className="text-midnight tabular">{formatInr(s.budgetInr)}</strong>.
        </p>
      </Card>
    );
  }

  return (
    <Card as="section" id="budget" aria-labelledby={legendId} className="grid scroll-mt-24 gap-4">
      <div className="grid gap-1">
        <h2 id={legendId} className="font-display text-xl leading-7 font-semibold">
          Vote on the budget
        </h2>
        <p className="flex items-start gap-2 text-[15px] text-slate">
          <Lock aria-hidden="true" className="mt-1 size-4 shrink-0 text-glacier" />
          Your vote is private. The budget is the middle vote when the group locks.
        </p>
      </div>
      {!s ? (
        summary.error ? (
          <p className="text-slate">{friendlyMessage(summary.error)}</p>
        ) : (
          <div role="status" className="grid grid-cols-2 gap-3">
            <span className="sr-only">Loading your vote…</span>
            {[0, 1, 2, 3].map(i => (
              <Skeleton key={i} className="h-12 rounded-full" />
            ))}
          </div>
        )
      ) : (
        <>
          <div role="radiogroup" aria-labelledby={legendId} className="grid grid-cols-2 gap-3">
            {chips.map(v => {
              const on = selected === v;
              return (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => {
                    setChoice(v);
                    setState(st => ({ ...st, saved: false }));
                  }}
                  className={`inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full border text-[15px] font-bold tabular transition-colors ${on ? "border-glacier bg-ice-100 text-glacier-deep" : "border-ice-200 bg-white text-midnight hover:bg-frost"}`}
                >
                  {on && <Check aria-hidden="true" className="size-4" strokeWidth={3} />}
                  {formatInr(v)}
                </button>
              );
            })}
            <button
              type="button"
              role="radio"
              aria-checked={selected === "custom"}
              onClick={() => {
                setChoice("custom");
                setState(st => ({ ...st, saved: false }));
              }}
              className={`col-span-2 inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full border text-[15px] font-bold ${selected === "custom" ? "border-glacier bg-ice-100 text-glacier-deep" : "border-ice-200 bg-white text-midnight hover:bg-frost"}`}
            >
              {selected === "custom" && <Check aria-hidden="true" className="size-4" strokeWidth={3} />}
              Custom amount
            </button>
          </div>
          {selected === "custom" && (
            <Input
              label="Your amount"
              prefix="₹"
              inputMode="numeric"
              pattern="[0-9]*"
              value={customValue}
              error={customError}
              hint={`Between ${formatRange(group.budgetMinInr, group.budgetMaxInr)}`}
              onChange={e => {
                setChoice("custom");
                setCustom(e.target.value.replace(/[^\d]/g, ""));
                setState(st => ({ ...st, saved: false }));
              }}
            />
          )}
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={save} loading={state.busy} disabled={amount == null || !!customError || (selected === "custom" && !customValue)}>
              {myVote != null ? "Update my vote" : "Save my vote"}
            </Button>
            <p role="status" className="text-[15px] font-bold">
              {state.saved && (
                <span className="inline-flex items-center gap-1 text-pine">
                  <Check aria-hidden="true" className="size-4" /> Vote saved
                </span>
              )}
              {state.error && <span className="text-berry">{state.error}</span>}
            </p>
          </div>
          <p className="text-[13px] leading-[18px] text-slate">
            {s.voteCount === 1 ? "1 person has voted so far." : `${s.voteCount} people have voted so far.`}
          </p>
        </>
      )}
    </Card>
  );
}
