"use client";

import { ArrowRight, Gift, HandHeart, Plus, ShieldCheck, Snowflake, Sparkles, Vote } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import Button, { buttonClass } from "@/components/Button";
import Card from "@/components/Card";
import ConfirmDialog from "@/components/Dialog";
import { useGroupContext } from "@/components/GroupShell";
import GroupHero from "@/components/GroupHero";
import InviteCard from "@/components/InviteCard";
import PriceTag from "@/components/PriceTag";
import Screen, { SectionTitle } from "@/components/Screen";
import { EmptyState, ErrorState, Skeleton } from "@/components/States";
import { GiftBox } from "@/components/art";
import { api } from "@/lib/api";
import { friendlyMessage, isApiError } from "@/lib/errors";
import { formatDate, formatInr, formatIstLong } from "@/lib/format";
import { useApi } from "@/lib/hooks";
import type { Group } from "@/lib/types";

function newRequestId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function DrawCard({ group, onDrawn }: { group: Group; onDrawn: () => void }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef<string | null>(null);
  // Organisers get memberCount; without it, offer the button and let the server explain.
  const joined = group.memberCount;
  const tooFew = joined !== undefined && joined < 3;

  function openDialog() {
    requestId.current = newRequestId(); // one id per draw action, reused if the user retries
    setError(null);
    setOpen(true);
  }

  async function draw() {
    setBusy(true);
    setError(null);
    try {
      await api.runDraw({ groupId: group.id, requestId: requestId.current ?? newRequestId() });
      setOpen(false);
      onDrawn();
    } catch (e) {
      const detail = isApiError(e) ? (e.data as { code?: string; activeCount?: number; minimum?: number } | null) : null;
      setError(
        detail?.code === "NOT_ENOUGH_MEMBERS"
          ? `You need at least ${detail.minimum ?? 3} people to draw names, and ${detail.activeCount === 1 ? "only you have" : `${detail.activeCount ?? "fewer"} have`} joined. Share the invite link and try again.`
          : friendlyMessage(e),
      );
      if (isApiError(e) && e.code === "DRAW_IMPOSSIBLE") requestId.current = newRequestId();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="grid gap-4 text-center">
      <GiftBox size={56} className="mx-auto" />
      <div className="grid gap-1">
        <h2 className="font-display text-xl leading-7 font-semibold">Ready when you are</h2>
        <p className="text-slate">
          The draw runs by itself when the group locks. You can also run it now once at least 3 people have joined.
        </p>
      </div>
      {tooFew ? (
        <p className="mx-auto rounded-xl bg-ice-100/70 px-4 py-2 font-bold text-midnight">
          {joined === 1 ? "Only you so far." : `${joined} of 3 people so far.`} Share the invite to draw early.
        </p>
      ) : (
        <Button onClick={openDialog} className="mx-auto w-full max-w-[280px]" icon={<Sparkles aria-hidden="true" className="size-4" />}>
          Run the draw
        </Button>
      )}
      <ConfirmDialog
        open={open}
        title="Run the draw now?"
        confirmLabel="Run the draw"
        busy={busy}
        error={error}
        onConfirm={draw}
        onClose={() => setOpen(false)}
      >
        <p>Everyone gets one giftee, following your rules. This locks the group:</p>
        <ul className="ml-5 list-disc">
          <li>nobody new can join,</li>
          <li>the budget fixes at the middle vote,</li>
          <li>it can&apos;t be undone.</li>
        </ul>
        <p>Nobody, including you, will see who drew whom.</p>
      </ConfirmDialog>
    </Card>
  );
}

function StatusCard({ group }: { group: Group }) {
  const base = `/g/${encodeURIComponent(group.id)}`;
  if (group.status === "OPEN") {
    return (
      <Card className="flex items-start gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-ice-100 text-glacier">
          <Snowflake aria-hidden="true" className="size-6" strokeWidth={1.75} />
        </span>
        <div className="grid gap-1">
          <h2 className="font-display text-xl leading-7 font-semibold">Waiting for the draw</h2>
          <p className="text-slate">
            Names are drawn when the group locks. Until then, add your wishes so your Santa has ideas.
          </p>
        </div>
      </Card>
    );
  }
  if (group.status === "DRAWN") {
    return (
      <Card className="grid gap-4 text-center">
        <GiftBox variant="reveal" size={72} className="mx-auto" />
        <div className="grid gap-1">
          <h2 className="font-display text-2xl leading-8 font-semibold">Names are drawn!</h2>
          <p className="text-slate">Your giftee is wrapped and waiting. Only you can open it.</p>
        </div>
        <Link href={`${base}/giftee`} className={`${buttonClass()} mx-auto w-full max-w-[280px]`}>
          <Gift aria-hidden="true" className="size-4" />
          Unwrap your giftee
        </Link>
      </Card>
    );
  }
  return (
    <Card className="grid gap-4 text-center">
      <GiftBox variant="reveal" size={72} className="mx-auto" />
      <div className="grid gap-1">
        <h2 className="font-display text-2xl leading-8 font-semibold">It&apos;s reveal day</h2>
        <p className="text-slate">Find out who your Secret Santa was.</p>
      </div>
      <Link href={`${base}/reveal`} className={`${buttonClass()} mx-auto w-full max-w-[280px]`}>
        <HandHeart aria-hidden="true" className="size-4" />
        See your Santa
      </Link>
    </Card>
  );
}

function WishesCard({ group }: { group: Group }) {
  const wishes = useApi(`wishes:${group.id}`, () => api.listMyWishes({ groupId: group.id }));
  const href = `/g/${encodeURIComponent(group.id)}/wishes`;
  const budget = group.budgetInr ?? group.budgetMaxInr;
  return (
    <Card className="grid gap-4">
      <SectionTitle icon={<Sparkles aria-hidden="true" className="size-5 text-star" />}>Your wishes</SectionTitle>
      {wishes.loading && !wishes.data ? (
        <div role="status" className="grid gap-3">
          <span className="sr-only">Loading your wishes…</span>
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
        </div>
      ) : wishes.error ? (
        <p role="alert" className="text-slate">
          {friendlyMessage(wishes.error)}{" "}
          <button type="button" onClick={wishes.reload} className="inline-flex min-h-11 items-center font-bold text-glacier underline">
            Try again
          </button>
        </p>
      ) : !wishes.data?.length ? (
        <EmptyState
          title="No wishes yet!"
          action={
            group.status !== "REVEALED" && (
              <Link href={href} className={buttonClass("secondary", "sm")}>
                <Plus aria-hidden="true" className="size-4" />
                Add a wish
              </Link>
            )
          }
        >
          Add a wish to help your Santa pick the perfect gift.
        </EmptyState>
      ) : (
        <>
          <ol className="grid gap-2">
            {wishes.data.map(w => (
              <li key={w.id} className="flex items-center gap-3 rounded-2xl bg-frost px-4 py-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ice-100 text-[13px] font-bold text-glacier-deep">
                  {w.rank}
                </span>
                <span className="min-w-0 flex-1 truncate font-bold">{w.title}</span>
                <PriceTag amount={w.priceInr} budget={budget} />
              </li>
            ))}
          </ol>
          {group.status !== "REVEALED" && (
            <Link href={href} className={`${buttonClass("secondary", "sm")} justify-self-start`}>
              {wishes.data.length < 3 ? "Add or edit wishes" : "Edit wishes"}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          )}
        </>
      )}
    </Card>
  );
}

function BudgetCard({ group }: { group: Group }) {
  const summary = useApi(`budget:${group.id}`, () => api.getBudgetSummary({ groupId: group.id }));
  const href = `/g/${encodeURIComponent(group.id)}/wishes#budget`;
  const s = summary.data;
  return (
    <Card className="flex items-start gap-4">
      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-ice-100 text-glacier">
        <Vote aria-hidden="true" className="size-6" strokeWidth={1.75} />
      </span>
      <div className="grid min-w-0 flex-1 gap-1">
        <h2 className="font-display text-xl leading-7 font-semibold">Budget vote</h2>
        {!s ? (
          summary.error ? (
            <p className="text-slate">{friendlyMessage(summary.error)}</p>
          ) : (
            <Skeleton className="h-5 w-3/4" />
          )
        ) : "budgetInr" in s ? (
          <p className="text-slate">
            The budget is <strong className="text-midnight tabular">{formatInr(s.budgetInr)}</strong>.
          </p>
        ) : (
          <p className="text-slate">
            {s.myVote != null ? (
              <>
                You voted <strong className="text-midnight tabular">{formatInr(s.myVote)}</strong>. Your vote is private.
              </>
            ) : (
              "Pick an amount you're comfortable with. Your vote is private."
            )}{" "}
            {s.voteCount === 1 ? "1 vote so far." : `${s.voteCount} votes so far.`}
          </p>
        )}
        {s && !("budgetInr" in s) && (
          <Link href={href} className={`${buttonClass("secondary", "sm")} mt-2 justify-self-start`}>
            {s.myVote != null ? "Change my vote" : "Vote now"}
          </Link>
        )}
      </div>
    </Card>
  );
}

/** Organiser-only overview: counts, never who sent what (design.md privacy table). */
function GiftProgress({ sent, total }: { sent: number; total: number }) {
  const pct = total > 0 ? Math.round((sent / total) * 100) : 0;
  return (
    <Card className="grid gap-3">
      <h2 className="font-display text-xl leading-7 font-semibold">Gift progress</h2>
      <p className="text-slate">
        <strong className="text-midnight tabular">
          {sent} of {total}
        </strong>{" "}
        gifts are on their way.
      </p>
      <div role="progressbar" aria-label="Gifts sent" aria-valuemin={0} aria-valuemax={total} aria-valuenow={sent} className="h-3 overflow-hidden rounded-full bg-ice-100">
        <div className="h-full rounded-full bg-glacier transition-[width] duration-500" style={{ width: `${pct}%` }} />
      </div>
      <p className="text-[13px] leading-[18px] text-slate">Only counts are shown, so nobody&apos;s pairing is revealed.</p>
    </Card>
  );
}

export default function GroupHome() {
  const { data: group, reload, error } = useGroupContext();
  const [justDrew, setJustDrew] = useState(false);
  if (!group) return <ErrorState error={error} onRetry={reload} />;
  const base = `/g/${encodeURIComponent(group.id)}`;

  return (
    <Screen wide className="grid gap-5">
      <GroupHero group={group} />
      {justDrew && (
        <p role="status" className="frosted flex items-center gap-2 !bg-white px-5 py-4 font-bold text-pine">
          <ShieldCheck aria-hidden="true" className="size-5" />
          Names drawn! Everyone can now unwrap their giftee.
        </p>
      )}
      <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
        <div className="grid gap-5">
          {group.status === "OPEN" && group.isOrganiser ? (
            <DrawCard
              group={group}
              onDrawn={() => {
                setJustDrew(true);
                reload();
              }}
            />
          ) : (
            <StatusCard group={group} />
          )}
          {group.status !== "OPEN" && group.isOrganiser && group.memberCount != null && group.sentCount != null && (
            <GiftProgress sent={group.sentCount} total={group.memberCount} />
          )}
          <WishesCard group={group} />
        </div>
        <div className="grid gap-5">
          {group.status === "OPEN" && <BudgetCard group={group} />}
          {group.status === "OPEN" && group.isOrganiser && (
            <Card className="grid gap-4">
              <SectionTitle>Invite friends</SectionTitle>
              <p className="-mt-2 text-slate">Anyone with this link can join until {formatIstLong(new Date(group.lockAt))}.</p>
              <InviteCard code={group.inviteCode} groupName={group.name} compact />
            </Card>
          )}
          {group.status === "OPEN" && group.isOrganiser && (
            <Card className="flex items-start gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-ice-100 text-glacier">
                <ShieldCheck aria-hidden="true" className="size-6" strokeWidth={1.75} />
              </span>
              <div className="grid gap-1">
                <h2 className="font-display text-xl leading-7 font-semibold">Draw rules</h2>
                <p className="text-slate">Keep couples or siblings from drawing each other.</p>
                <Link href={`${base}/rules`} className={`${buttonClass("secondary", "sm")} mt-2 justify-self-start`}>
                  Set rules
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
            </Card>
          )}
          {group.status !== "OPEN" && (
            <Card className="flex items-start gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-ice-100 text-glacier">
                <HandHeart aria-hidden="true" className="size-6" strokeWidth={1.75} />
              </span>
              <div className="grid gap-1">
                <h2 className="font-display text-xl leading-7 font-semibold">
                  {group.status === "REVEALED" ? "Reveal day" : `Reveal on ${formatDate(group.revealAt)}`}
                </h2>
                <p className="text-slate">
                  {group.status === "REVEALED"
                    ? "Everyone can now see who their Santa was."
                    : "On reveal day you'll find out who your Santa was. Delivery addresses are deleted soon after."}
                </p>
                {group.status === "REVEALED" && (
                  <Link href={`${base}/reveal`} className={`${buttonClass("secondary", "sm")} mt-2 justify-self-start`}>
                    See your Santa
                  </Link>
                )}
              </div>
            </Card>
          )}
        </div>
      </div>
    </Screen>
  );
}
