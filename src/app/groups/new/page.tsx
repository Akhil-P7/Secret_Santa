"use client";

import { ArrowRight, CalendarClock, Check, Package, PartyPopper, Users } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { groupCreationSchema } from "../../../../shared/schemas";
import Button, { buttonClass } from "@/components/Button";
import Card from "@/components/Card";
import Input, { Select } from "@/components/Input";
import InviteCard from "@/components/InviteCard";
import Screen, { PageTitle } from "@/components/Screen";
import { InlineError } from "@/components/States";
import { SnowyScene } from "@/components/art";
import { api } from "@/lib/api";
import { HALF_HOURS, formatClock, formatDuration, formatIstLong, fromIst, istParts } from "@/lib/format";
import type { ExchangeMode, Group } from "@/lib/types";

type Fields = {
  name: string;
  min: string;
  max: string;
  lockDate: string;
  lockTime: string;
  revealDate: string;
  exchangeMode: ExchangeMode;
};
type FieldErrors = Partial<Record<keyof Fields, string>>;

const DAY = 86_400_000;
/** Reveal happens at 6 pm IST on the chosen day. */
const REVEAL_TIME = "18:00";

/** Lock in two days at 9 pm IST; reveal on Christmas if that is at least a day later, else three days after the lock. */
function defaults(): Fields {
  const lockDate = istParts(new Date(Date.now() + 2 * DAY)).date;
  const lock = fromIst(lockDate, "21:00");
  const xmas = `${lockDate.slice(0, 4)}-12-25`;
  const revealDate = fromIst(xmas, REVEAL_TIME).getTime() > lock.getTime() + DAY ? xmas : istParts(new Date(lock.getTime() + 3 * DAY)).date;
  return { name: "", min: "300", max: "1000", lockDate, lockTime: "21:00", revealDate, exchangeMode: "SHIP" };
}

const modes: { value: ExchangeMode; title: string; body: string; Icon: typeof Package }[] = [
  { value: "SHIP", title: "Ship", body: "Friends in different cities. Each person adds an address only their Santa sees.", Icon: Package },
  { value: "IN_PERSON", title: "In person", body: "Swap gifts at a party, hostel or office. No addresses needed.", Icon: Users },
];

function validate(f: Fields): { errors: FieldErrors; form?: Parameters<typeof api.createGroup>[0]["group"] } {
  const errors: FieldErrors = {};
  const min = Number(f.min);
  const max = Number(f.max);
  if (!f.name.trim()) errors.name = "Give your group a name.";
  else if (f.name.trim().length > 60) errors.name = "Keep the name under 60 characters.";
  if (!Number.isInteger(min) || min <= 0) errors.min = "Enter a whole amount in rupees.";
  if (!Number.isInteger(max) || max <= 0) errors.max = "Enter a whole amount in rupees.";
  else if (!errors.min && max <= min) errors.max = "The maximum must be more than the minimum.";
  const lock = fromIst(f.lockDate, f.lockTime);
  const reveal = fromIst(f.revealDate, REVEAL_TIME);
  if (Number.isNaN(lock.getTime())) errors.lockDate = "Pick the day joining closes.";
  else if (lock.getTime() <= Date.now() + 60_000) errors.lockDate = "Pick a day and time in the future.";
  if (Number.isNaN(reveal.getTime())) errors.revealDate = "Pick a reveal date.";
  else if (!errors.lockDate && reveal.getTime() <= lock.getTime()) errors.revealDate = "Reveal day must come after the lock time.";
  if (Object.keys(errors).length) return { errors };

  const form = {
    name: f.name.trim(),
    budgetMinInr: min,
    budgetMaxInr: max,
    lockAt: lock.toISOString(),
    revealAt: reveal.toISOString(),
    exchangeMode: f.exchangeMode,
  };
  // Same schema the backend re-checks.
  const parsed = groupCreationSchema.safeParse(form);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = ({ name: "name", budgetMinInr: "min", budgetMaxInr: "max", lockAt: "lockDate", revealAt: "revealDate" } as const)[String(issue.path[0]) as "name"];
      if (key && !errors[key]) errors[key] = issue.message;
    }
    return { errors };
  }
  return { errors, form };
}

export default function CreateGroup() {
  const [f, setF] = useState<Fields>(defaults);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [created, setCreated] = useState<Group | null>(null);
  const today = useMemo(() => istParts(new Date()).date, []);
  const lock = fromIst(f.lockDate, f.lockTime);
  const reveal = fromIst(f.revealDate, REVEAL_TIME);
  const lockValid = !Number.isNaN(lock.getTime()) && lock.getTime() > Date.now();

  const set = <K extends keyof Fields>(k: K, v: Fields[K]) => {
    setF(prev => ({ ...prev, [k]: v }));
    if (errors[k]) setErrors(prev => ({ ...prev, [k]: undefined }));
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    const { errors: errs, form } = validate(f);
    setErrors(errs);
    if (!form) {
      const first = Object.keys(errs)[0];
      if (first) document.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setBusy(true);
    setError(null);
    try {
      setCreated(await api.createGroup({ group: form }));
      window.scrollTo({ top: 0 });
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  if (created) {
    return (
      <Screen className="pb-16">
        <div className="frosted overflow-hidden !bg-gradient-to-b from-ice-100 via-frost to-white !p-0">
          <div className="px-6 pt-6">
            <PartyPopper aria-hidden="true" className="size-8 text-glacier" strokeWidth={1.75} />
            <h1 className="mt-2 font-display text-[28px] leading-[34px] font-semibold">Your group is ready!</h1>
          </div>
          <SnowyScene bare height={120} snowman />
          <div className="grid gap-5 p-5 sm:p-6">
            <p className="text-slate">
              Share the link with everyone in <strong className="text-midnight">{created.name}</strong>. They can join until{" "}
              {formatIstLong(new Date(created.lockAt))}.
            </p>
            <InviteCard code={created.inviteCode} groupName={created.name} />
            <Link href={`/g/${encodeURIComponent(created.id)}`} className={buttonClass("secondary")}>
              Go to the group
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>
      </Screen>
    );
  }

  return (
    <Screen className="pb-16">
      <PageTitle title="Create a group" subtitle="Takes about a minute. You can share the invite link straight after." />
      <form onSubmit={submit} noValidate className="grid gap-5">
        <Card className="grid gap-5">
          <Input
            label="Group name"
            name="name"
            placeholder="e.g. Diwali Batch '24 Santa"
            value={f.name}
            maxLength={60}
            counter={{ value: f.name.length, max: 60 }}
            error={errors.name}
            onChange={e => set("name", e.target.value)}
            autoComplete="off"
            required
          />
          <fieldset className="grid gap-2">
            <legend className="mb-1.5 text-[15px] font-bold">Budget range</legend>
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="From"
                name="min"
                prefix="₹"
                inputMode="numeric"
                pattern="[0-9]*"
                value={f.min}
                error={errors.min}
                onChange={e => set("min", e.target.value.replace(/[^\d]/g, ""))}
              />
              <Input
                label="Up to"
                name="max"
                prefix="₹"
                inputMode="numeric"
                pattern="[0-9]*"
                value={f.max}
                error={errors.max}
                onChange={e => set("max", e.target.value.replace(/[^\d]/g, ""))}
              />
            </div>
            <p className="text-[13px] leading-[18px] text-slate">Everyone votes privately inside this range. The budget is the middle vote.</p>
          </fieldset>
        </Card>

        <Card className="grid gap-5">
          <fieldset className="grid gap-2">
            <legend className="mb-1.5 text-[15px] font-bold">Lock time</legend>
            <div className="grid grid-cols-[1.2fr_1fr] items-start gap-3">
              <Input
                label="Date"
                name="lockDate"
                type="date"
                min={today}
                value={f.lockDate}
                error={errors.lockDate}
                onChange={e => set("lockDate", e.target.value)}
              />
              <Select label="Time (IST)" name="lockTime" value={f.lockTime} onChange={e => set("lockTime", e.target.value)}>
                {HALF_HOURS.map(t => (
                  <option key={t} value={t}>
                    {formatClock(t)}
                  </option>
                ))}
              </Select>
            </div>
            <p className="text-[13px] leading-[18px] text-slate">Joining and budget votes close then, and the draw runs by itself.</p>
            {lockValid && (
              <ReadBack>
                Locks {formatIstLong(lock)}, in {formatDuration(lock.getTime() - Date.now())}
              </ReadBack>
            )}
          </fieldset>
          <div className="grid gap-2">
            <Input
              label="Reveal date"
              name="revealDate"
              type="date"
              min={f.lockDate || today}
              value={f.revealDate}
              error={errors.revealDate}
              hint="Everyone finds out who their Santa was at 6:00 pm IST that day."
              onChange={e => set("revealDate", e.target.value)}
            />
            {!Number.isNaN(reveal.getTime()) && <ReadBack>Reveal on {formatIstLong(reveal)}</ReadBack>}
          </div>
        </Card>

        <fieldset className="grid gap-3">
          <legend className="mb-2 font-display text-xl leading-7 font-semibold">How will gifts reach people?</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {modes.map(({ value, title, body, Icon }) => {
              const checked = f.exchangeMode === value;
              return (
                <label
                  key={value}
                  className={`frosted relative flex cursor-pointer gap-4 p-5 transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-glacier ${checked ? "!border-glacier !bg-ice-100/60 outline-2 -outline-offset-1 outline-glacier" : "hover:!bg-white"}`}
                >
                  <input
                    type="radio"
                    name="exchangeMode"
                    value={value}
                    checked={checked}
                    onChange={() => set("exchangeMode", value)}
                    className="sr-only"
                  />
                  <span className={`grid size-12 shrink-0 place-items-center rounded-full ${checked ? "bg-glacier text-white" : "bg-ice-100 text-glacier"}`}>
                    <Icon aria-hidden="true" className="size-6" strokeWidth={1.75} />
                  </span>
                  <span className="grid gap-1">
                    <span className="flex items-center gap-2 text-[17px] font-bold">
                      {title}
                      {checked && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-glacier px-2 py-0.5 text-[12px] leading-4 text-white">
                          <Check aria-hidden="true" className="size-3" strokeWidth={3} />
                          Selected
                        </span>
                      )}
                    </span>
                    <span className="text-[15px] leading-[22px] text-slate">{body}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <InlineError error={error} />
        <Button type="submit" loading={busy} className="w-full sm:w-auto sm:justify-self-start">
          Create group
        </Button>
      </form>
    </Screen>
  );
}

/** Plain-words echo of a picked date, so nobody has to decode the native picker's format. */
function ReadBack({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-2 rounded-xl bg-ice-100/70 px-3 py-2 text-[15px] leading-[22px] font-bold text-midnight">
      <CalendarClock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-glacier" />
      <span>{children}</span>
    </p>
  );
}
