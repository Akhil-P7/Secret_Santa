"use client";

import { ArrowRight, CalendarHeart, Plus, Ticket } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import Button, { buttonClass } from "@/components/Button";
import Card from "@/components/Card";
import { StatusChip } from "@/components/Chip";
import Countdown from "@/components/Countdown";
import Input from "@/components/Input";
import Screen, { PageTitle } from "@/components/Screen";
import { CardsSkeleton, EmptyState, ErrorState } from "@/components/States";
import { PineTree } from "@/components/art";
import { api } from "@/lib/api";
import { formatDate, formatInr, formatRange } from "@/lib/format";
import { useApi } from "@/lib/hooks";
import type { Group } from "@/lib/types";

function GroupCard({ group }: { group: Group }) {
  return (
    <li>
      <Link
        href={`/g/${encodeURIComponent(group.id)}`}
        className="frosted group relative flex h-full flex-col gap-3 overflow-hidden p-5 transition-shadow hover:shadow-frost-lg sm:p-6"
      >
        <PineTree height={70} tone="sky" className="absolute -right-2 -bottom-3 opacity-40" />
        <div className="flex items-center justify-between gap-3">
          <StatusChip status={group.status} />
          {group.isOrganiser && <span className="text-[13px] font-bold text-glacier-deep">Organiser</span>}
        </div>
        <h2 className="font-display text-xl leading-7 font-semibold">{group.name}</h2>
        <div className="grid gap-1 text-[15px]">
          {group.status === "OPEN" ? (
            <Countdown to={group.lockAt} />
          ) : (
            <span className="inline-flex items-center gap-1.5 text-slate">
              <CalendarHeart aria-hidden="true" className="size-4" strokeWidth={1.75} />
              {group.status === "REVEALED" ? "Revealed" : `Reveal day ${formatDate(group.revealAt)}`}
            </span>
          )}
          <span className="text-slate">
            Budget{" "}
            <strong className="text-midnight tabular">
              {group.budgetInr != null ? formatInr(group.budgetInr) : formatRange(group.budgetMinInr, group.budgetMaxInr)}
            </strong>
          </span>
        </div>
        <span className="mt-auto inline-flex items-center gap-1 pt-1 font-bold text-glacier">
          {group.status === "DRAWN" ? "Unwrap your giftee" : "Open"}
          <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </Link>
    </li>
  );
}

function JoinWithCode() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string>();
  function submit(e: FormEvent) {
    e.preventDefault();
    const raw = code.trim();
    // Accept a full invite link or just the code.
    const fromLink = raw.match(/\/join\/([^/?#\s]+)/)?.[1];
    const value = decodeURIComponent(fromLink ?? raw);
    if (!value) return setError("Paste the invite link or code.");
    router.push(`/join/${encodeURIComponent(value)}`);
  }
  return (
    <Card as="section" aria-labelledby="join-code-title" className="grid gap-3">
      <h2 id="join-code-title" className="flex items-center gap-2 font-display text-xl leading-7 font-semibold">
        <Ticket aria-hidden="true" className="size-5 text-glacier" />
        Got an invite?
      </h2>
      <form onSubmit={submit} className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-start">
        <Input
          label="Invite link or code"
          placeholder="e.g. dIwAli2024"
          value={code}
          error={error}
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          hint="Codes are case-sensitive."
          onChange={e => {
            setCode(e.target.value);
            setError(undefined);
          }}
        />
        <Button type="submit" variant="secondary" className="sm:mt-[26px]">
          Open invite
        </Button>
      </form>
    </Card>
  );
}

export default function GroupsPage() {
  const groups = useApi("my-groups", () => api.listMyGroups());
  return (
    <Screen wide className="pb-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageTitle title="My groups" subtitle="Every Secret Santa you organise or belong to." />
        {/* With no groups, the empty state carries the one create button. */}
        {groups.data?.length !== 0 && (
          <Link href="/groups/new" className={`${buttonClass()} mb-5`}>
            <Plus aria-hidden="true" className="size-4" />
            Create a group
          </Link>
        )}
      </div>
      {groups.error ? (
        <ErrorState error={groups.error} onRetry={groups.reload} title="We couldn't load your groups" />
      ) : !groups.data ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <CardsSkeleton cards={1} label="Loading your groups" />
          <div className="hidden md:block">
            <CardsSkeleton cards={1} />
          </div>
        </div>
      ) : groups.data.length === 0 ? (
        <Card>
          <EmptyState
            title="No groups yet"
            action={
              <Link href="/groups/new" className={buttonClass()}>
                <Plus aria-hidden="true" className="size-4" />
                Create your first group
              </Link>
            }
          >
            Start one for your friends, or open the invite link someone shared with you.
          </EmptyState>
        </Card>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {groups.data.map(g => (
            <GroupCard key={g.id} group={g} />
          ))}
        </ul>
      )}
      <div className="mt-8 max-w-[620px]">
        <JoinWithCode />
      </div>
    </Screen>
  );
}
