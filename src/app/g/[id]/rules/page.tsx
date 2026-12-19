"use client";

import { ArrowLeftRight, ArrowRight, ShieldCheck, Trash2 } from "lucide-react";
import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import Button, { buttonClass } from "@/components/Button";
import Card from "@/components/Card";
import { useGroupContext } from "@/components/GroupShell";
import Screen, { PageTitle } from "@/components/Screen";
import { CardsSkeleton, EmptyState, ErrorState, InlineError } from "@/components/States";
import { api } from "@/lib/api";
import { friendlyMessage, isApiError } from "@/lib/errors";
import { useApi } from "@/lib/hooks";
import type { Group, Member, Rule } from "@/lib/types";

const MAX_RULES = 30;

function Select({
  label,
  value,
  onChange,
  members,
  exclude,
  error,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  members: Member[];
  exclude?: string;
  error?: string;
}) {
  const id = useId();
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-[15px] font-bold">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={e => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        className={`min-h-12 w-full appearance-none rounded-2xl border-[1.5px] bg-white bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2216%22 height=%2216%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%2348627e%22 stroke-width=%222%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[right_14px_center] bg-no-repeat px-4 pr-10 text-base ${error ? "border-berry" : "border-ice-200"} focus:border-glacier`}
      >
        <option value="">Choose a person</option>
        {members.map(m => (
          <option key={m.userId} value={m.userId} disabled={m.userId === exclude}>
            {m.displayName}
          </option>
        ))}
      </select>
      {error && <p className="text-[13px] font-bold text-berry">⚠ {error}</p>}
    </div>
  );
}

function RulesEditor({ group }: { group: Group }) {
  const members = useApi(`members:${group.id}`, () => api.listGroupMembers({ groupId: group.id }));
  const rules = useApi(`rules:${group.id}`, () => api.listExclusions({ groupId: group.id }));
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [bothWays, setBothWays] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [fieldError, setFieldError] = useState<string>();
  const [removing, setRemoving] = useState<string | null>(null);
  const [removeError, setRemoveError] = useState<string | null>(null);

  const active = (members.data ?? []).filter(m => m.status === "ACTIVE" && m.userId);
  const nameOf = (id: string) => members.data?.find(m => m.userId === id)?.displayName ?? "Someone who left";

  if (members.error || rules.error) {
    const err = members.error ?? rules.error;
    const locked = isApiError(err) && err.code === "GROUP_LOCKED";
    return (
      <ErrorState
        error={err}
        title={locked ? "Rules are locked" : "We couldn't load the rules"}
        onRetry={locked ? undefined : () => (members.reload(), rules.reload())}
      />
    );
  }
  if (!members.data || !rules.data) return <CardsSkeleton cards={2} label="Loading rules" />;

  async function add(e: FormEvent) {
    e.preventDefault();
    if (!a || !b) return setFieldError("Pick two people.");
    if (a === b) return setFieldError("Pick two different people.");
    setFieldError(undefined);
    setBusy(true);
    setError(null);
    try {
      await api.addExclusion({ groupId: group.id, giverId: a, receiverId: b, bothWays });
      setA("");
      setB("");
      rules.reload();
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  async function remove(rule: Rule) {
    const key = `${rule.giverId}#${rule.receiverId}`;
    setRemoving(key);
    setRemoveError(null);
    try {
      await api.removeExclusion({ groupId: group.id, giverId: rule.giverId, receiverId: rule.receiverId });
      rules.reload();
    } catch (err) {
      setRemoveError(friendlyMessage(err));
    } finally {
      setRemoving(null);
    }
  }

  const full = rules.data.length >= MAX_RULES;

  return (
    <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
      <Card as="section" aria-labelledby="add-rule" className="grid gap-4">
        <h2 id="add-rule" className="font-display text-xl leading-7 font-semibold">
          Add a rule
        </h2>
        {active.length < 2 ? (
          <p className="text-slate">Rules need at least two people in the group. Share the invite link first.</p>
        ) : (
          <form onSubmit={add} className="grid gap-4">
            <Select label="First person" value={a} onChange={v => (setA(v), setFieldError(undefined))} members={active} exclude={b} />
            <Select label="Second person" value={b} onChange={v => (setB(v), setFieldError(undefined))} members={active} exclude={a} error={fieldError} />
            <button
              type="button"
              role="switch"
              aria-checked={bothWays}
              onClick={() => setBothWays(v => !v)}
              className="flex min-h-12 items-center justify-between gap-3 rounded-2xl border border-ice-200 bg-white px-4 py-2 text-left hover:bg-frost"
            >
              <span>
                <span className="block font-bold">Can&apos;t draw each other</span>
                <span className="block text-[13px] leading-[18px] text-slate">
                  {bothWays ? "Neither can be the other's Santa." : "Only the first person can't draw the second."}
                </span>
              </span>
              <span aria-hidden="true" className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full ${bothWays ? "bg-glacier" : "bg-slate/45"}`}>
                <span className={`absolute size-5 rounded-full bg-white shadow transition-transform ${bothWays ? "translate-x-[18px]" : "translate-x-0.5"}`} />
              </span>
            </button>
            <InlineError error={error} />
            <Button type="submit" loading={busy} disabled={full}>
              Add rule
            </Button>
            {full && <p className="text-[13px] text-slate">That&apos;s the maximum of {MAX_RULES} rules.</p>}
          </form>
        )}
      </Card>

      <Card as="section" aria-labelledby="rule-list" className="grid gap-4">
        <h2 id="rule-list" className="font-display text-xl leading-7 font-semibold">
          Rules <span className="font-sans text-[15px] font-bold text-slate tabular">{rules.data.length}</span>
        </h2>
        {rules.data.length === 0 ? (
          <EmptyState title="No rules yet" art={<ShieldCheck aria-hidden="true" className="size-10 text-glacier" strokeWidth={1.5} />}>
            Anyone can draw anyone. Add a rule for couples, siblings or flatmates who already swap gifts.
          </EmptyState>
        ) : (
          <ul className="grid gap-2">
            {rules.data.map(rule => {
              const key = `${rule.giverId}#${rule.receiverId}`;
              const Icon = rule.bothWays ? ArrowLeftRight : ArrowRight;
              return (
                <li key={key} className="flex items-center gap-3 rounded-2xl bg-frost py-2 pr-2 pl-4">
                  <Icon aria-hidden="true" className="size-4 shrink-0 text-glacier" />
                  <p className="min-w-0 flex-1 text-[15px]">
                    <strong>{nameOf(rule.giverId)}</strong>
                    {rule.bothWays ? " and " : " can't draw "}
                    <strong>{nameOf(rule.receiverId)}</strong>
                    {rule.bothWays && <span className="text-slate"> can&apos;t draw each other</span>}
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => remove(rule)}
                    loading={removing === key}
                    aria-label={`Remove rule for ${nameOf(rule.giverId)} and ${nameOf(rule.receiverId)}`}
                    className="!text-berry hover:!bg-berry/8"
                    icon={<Trash2 aria-hidden="true" className="size-4" />}
                  >
                    <span className="hidden min-[400px]:inline">Remove</span>
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
        {removeError && (
          <p role="alert" className="text-sm font-bold text-berry">
            {removeError}
          </p>
        )}
      </Card>
    </div>
  );
}

export default function RulesPage() {
  const { data: group } = useGroupContext();
  if (!group) return null;
  const back = `/g/${encodeURIComponent(group.id)}`;
  return (
    <Screen wide className="grid gap-5">
      <PageTitle title="Draw rules" subtitle="Pick two people who shouldn't be each other's Secret Santa. Only you see these rules." />
      {!group.isOrganiser ? (
        <Card>
          <EmptyState
            title="Only the organiser sets rules"
            art={<ShieldCheck aria-hidden="true" className="size-10 text-glacier" strokeWidth={1.5} />}
            action={
              <Link href={back} className={buttonClass("secondary", "sm")}>
                Back to the group
              </Link>
            }
          >
            Ask your organiser if two people shouldn&apos;t draw each other.
          </EmptyState>
        </Card>
      ) : group.status !== "OPEN" ? (
        <Card>
          <EmptyState
            title="Rules are locked"
            art={<ShieldCheck aria-hidden="true" className="size-10 text-glacier" strokeWidth={1.5} />}
            action={
              <Link href={back} className={buttonClass("secondary", "sm")}>
                Back to the group
              </Link>
            }
          >
            The draw has happened, so rules can&apos;t change now.
          </EmptyState>
        </Card>
      ) : (
        <RulesEditor group={group} />
      )}
    </Screen>
  );
}
