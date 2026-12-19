"use client";

import { Check, CheckCircle2, Copy, ExternalLink, Info, MapPin, Package, PackageCheck, ShoppingBag, Snowflake, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { startTransition, useEffect, useRef, useState } from "react";
import Button from "@/components/Button";
import Card from "@/components/Card";
import GiftReveal from "@/components/GiftReveal";
import { useGroupContext } from "@/components/GroupShell";
import PriceTag from "@/components/PriceTag";
import Screen, { SectionTitle } from "@/components/Screen";
import { CardsSkeleton, EmptyState, ErrorState, InlineError } from "@/components/States";
import { api } from "@/lib/api";
import { isApiError } from "@/lib/errors";
import { formatInr, formatIstLong, storeName } from "@/lib/format";
import { useApi } from "@/lib/hooks";
import type { Address, GiftStatus, Giftee, Group } from "@/lib/types";

const CHECKLIST = [
  { id: "phone", text: "Use their address, but your own mobile number, so every SMS, WhatsApp update and courier call comes to you." },
  { id: "gift", text: "Tick the store's gift option if it has one, so the price is left off the packing slip." },
  { id: "message", text: "Write the gift message as “From your Secret Santa”, not your name." },
  { id: "otp", text: "If the courier needs an OTP or directions, pass it on through the app, not your number." },
];

function useLocalState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) setValue(JSON.parse(raw) as T);
    } catch {
      // ignore
    }
  }, [key]);
  const set = (v: T) => {
    setValue(v);
    try {
      if (v === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(v));
    } catch {
      // ignore
    }
  };
  return [value, set] as const;
}

const noticeKey = (groupId: string) => `santa:notice:${groupId}`;
const NOTICE_EVENT = "santa:notice";

/**
 * myGiftee returns a repair notice only once (api.md: "read notice once and preserve it").
 * Store it the moment the response arrives, inside the fetch, so a discarded or repeated
 * request can't lose it; the banner shows it until the person dismisses it.
 */
function stashNotice(groupId: string, notice: string | null) {
  if (!notice) return;
  try {
    localStorage.setItem(noticeKey(groupId), notice);
    window.dispatchEvent(new Event(NOTICE_EVENT));
  } catch {
    // ignore
  }
}

function NoticeBanner({ groupId }: { groupId: string }) {
  const [notice, setNotice] = useState<string | null>(null);
  useEffect(() => {
    const read = () => {
      try {
        setNotice(localStorage.getItem(noticeKey(groupId)));
      } catch {
        setNotice(null);
      }
    };
    read();
    window.addEventListener(NOTICE_EVENT, read);
    return () => window.removeEventListener(NOTICE_EVENT, read);
  }, [groupId]);
  if (!notice) return null;
  function dismiss() {
    try {
      localStorage.removeItem(noticeKey(groupId));
    } catch {
      // ignore
    }
    setNotice(null);
  }
  return (
    <div role="status" className="frosted flex items-start gap-3 !bg-white p-4">
      <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-glacier" />
      <p className="flex-1 text-[15px] leading-[22px]">{notice}</p>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss this note"
        className="-m-2 grid size-11 shrink-0 place-items-center rounded-full text-slate hover:bg-ice-100"
      >
        <X aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}

function AddressCard({ address }: { address: Address }) {
  const [copied, setCopied] = useState(false);
  const lines = [address.recipientName, address.line1, address.line2, address.landmark ? `Landmark: ${address.landmark}` : null, `${address.city}, ${address.state} ${address.pinCode}`].filter(Boolean) as string[];
  async function copy() {
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }
  return (
    <Card as="section" aria-labelledby="addr-title" className="grid gap-3">
      <SectionTitle id="addr-title" icon={<MapPin aria-hidden="true" className="size-5 text-glacier" />}>
        Deliver to
      </SectionTitle>
      <address className="rounded-2xl bg-frost px-4 py-3 not-italic leading-6">
        {lines.map((l, i) => (
          <span key={i} className={`block ${i === 0 ? "font-bold" : ""}`}>
            {l}
          </span>
        ))}
      </address>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" size="sm" onClick={copy} icon={copied ? <Check aria-hidden="true" className="size-4" /> : <Copy aria-hidden="true" className="size-4" />}>
          {copied ? "Copied" : "Copy address"}
        </Button>
        <p className="text-[13px] leading-[18px] text-slate">Deleted automatically after reveal day.</p>
      </div>
    </Card>
  );
}

function Checklist({ groupId }: { groupId: string }) {
  const [done, setDone] = useLocalState<string[]>(`santa:checklist:${groupId}`, []);
  return (
    <Card as="section" aria-labelledby="checklist-title" className="grid gap-3">
      <SectionTitle id="checklist-title" icon={<ShoppingBag aria-hidden="true" className="size-5 text-glacier" />}>
        Before you buy
      </SectionTitle>
      <p className="-mt-1 text-[15px] text-slate">Stores message the phone number on the order. Keep the surprise:</p>
      <ul className="grid gap-2">
        {CHECKLIST.map(item => {
          const on = done.includes(item.id);
          return (
            <li key={item.id}>
              <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-2xl px-2 py-2 hover:bg-frost">
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => setDone(on ? done.filter(x => x !== item.id) : [...done, item.id])}
                  className="mt-0.5 size-5 shrink-0 accent-glacier"
                />
                <span className={`text-[15px] leading-[22px] ${on ? "text-slate line-through decoration-slate/50" : ""}`}>{item.text}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

const steps: { key: GiftStatus; label: (ship: boolean) => string }[] = [
  { key: "ASSIGNED", label: () => "Choosing" },
  { key: "BOUGHT", label: () => "Bought" },
  { key: "SENT", label: ship => (ship ? "Sent" : "Handed over") },
];

function GiftStatusCard({ group, giftee, onChange }: { group: Group; giftee: Giftee; onChange: (s: GiftStatus) => void }) {
  const ship = group.exchangeMode === "SHIP";
  const [chosen, setChosen] = useState<string>(giftee.wishes[0]?.id ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const current = steps.findIndex(s => s.key === giftee.giftStatus);
  const locked = group.status === "REVEALED";

  async function mark(status: "BOUGHT" | "SENT") {
    setBusy(true);
    setError(null);
    try {
      const res = await api.updateGiftStatus({ groupId: group.id, status, chosenWishId: status === "BOUGHT" ? chosen || null : undefined });
      onChange(res.giftStatus);
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card as="section" aria-labelledby="status-title" className="grid gap-4">
      <SectionTitle id="status-title" icon={<Package aria-hidden="true" className="size-5 text-glacier" />}>
        Gift status
      </SectionTitle>
      <ol className="grid grid-cols-3 gap-2" aria-label="Progress">
        {steps.map((s, i) => {
          const reached = i <= current;
          return (
            <li key={s.key} className="grid justify-items-center gap-1 text-center" aria-current={i === current ? "step" : undefined}>
              <span className={`grid size-9 place-items-center rounded-full border-2 ${reached ? "border-glacier bg-glacier text-white" : "border-ice-200 bg-white text-slate"}`}>
                {reached ? <Check aria-hidden="true" className="size-4" strokeWidth={3} /> : <span className="text-[13px] font-bold">{i + 1}</span>}
              </span>
              <span className={`text-[13px] leading-[18px] font-bold ${reached ? "text-midnight" : "text-slate"}`}>
                {s.label(ship)}
                <span className="sr-only">{reached ? " (done)" : " (not yet)"}</span>
              </span>
            </li>
          );
        })}
      </ol>

      {!locked && giftee.giftStatus === "ASSIGNED" && (
        <div className="grid gap-3">
          {giftee.wishes.length > 0 && (
            <fieldset className="grid gap-2">
              <legend className="mb-1 text-[15px] font-bold">Which wish did you get?</legend>
              {giftee.wishes.map(w => (
                <label key={w.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-2xl border border-ice-200 bg-white px-3 py-2 has-[:checked]:border-glacier has-[:checked]:bg-ice-100/60">
                  <input type="radio" name="chosen" value={w.id} checked={chosen === w.id} onChange={() => setChosen(w.id)} className="size-5 accent-glacier" />
                  <span className="flex-1 text-[15px] font-bold">{w.title}</span>
                </label>
              ))}
              <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-2xl border border-ice-200 bg-white px-3 py-2 has-[:checked]:border-glacier has-[:checked]:bg-ice-100/60">
                <input type="radio" name="chosen" value="" checked={chosen === ""} onChange={() => setChosen("")} className="size-5 accent-glacier" />
                <span className="flex-1 text-[15px] font-bold">Something else, a surprise</span>
              </label>
              <p className="text-[13px] leading-[18px] text-slate">Marking a wish as bought stops your giftee from changing it.</p>
            </fieldset>
          )}
          <Button onClick={() => mark("BOUGHT")} loading={busy} icon={<ShoppingBag aria-hidden="true" className="size-4" />}>
            I&apos;ve bought it
          </Button>
        </div>
      )}
      {!locked && giftee.giftStatus === "BOUGHT" && (
        <Button onClick={() => mark("SENT")} loading={busy} icon={<PackageCheck aria-hidden="true" className="size-4" />}>
          {ship ? "I've sent it" : "I've handed it over"}
        </Button>
      )}
      {giftee.giftStatus === "SENT" && (
        <p className="flex items-center gap-2 font-bold text-pine">
          <CheckCircle2 aria-hidden="true" className="size-5" />
          {ship ? "On its way. Nice work, Santa!" : "Delivered in person. Nice work, Santa!"}
        </p>
      )}
      <InlineError error={error} context={{ budget: giftee.budgetInr }} />
    </Card>
  );
}

function GifteeDetails({ group, giftee, setGiftee }: { group: Group; giftee: Giftee; setGiftee: (g: Giftee) => void }) {
  const ship = group.exchangeMode === "SHIP";
  return (
    <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
      <div className="grid gap-5">
        <Card as="section" aria-labelledby="their-wishes" className="grid gap-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <SectionTitle id="their-wishes">{giftee.displayName}&apos;s wishes</SectionTitle>
            <span className="text-[15px] text-slate">
              Budget <strong className="text-midnight tabular">{formatInr(giftee.budgetInr)}</strong>
            </span>
          </div>
          {giftee.wishes.length === 0 ? (
            <EmptyState title="No wishes within the budget" art={<Snowflake aria-hidden="true" className="size-10 text-glacier" strokeWidth={1.5} />}>
              Pick something thoughtful up to {formatInr(giftee.budgetInr)}. A book you loved or something cosy never fails.
            </EmptyState>
          ) : (
            <ol className="grid gap-3">
              {giftee.wishes.map(w => (
                <li key={w.id} className="grid gap-1 rounded-2xl bg-frost p-4">
                  <div className="flex items-start gap-3">
                    <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-ice-100 text-[13px] font-bold text-glacier-deep">
                      {w.rank}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold break-words">{w.title}</h3>
                      <p>
                        <PriceTag amount={w.priceInr} budget={giftee.budgetInr} />
                      </p>
                      {w.notes && <p className="mt-1 text-[15px] text-slate break-words">{w.notes}</p>}
                    </div>
                  </div>
                  {w.url ? (
                    <a href={w.url} target="_blank" rel="noopener noreferrer" className="ml-10 inline-flex min-h-11 items-center gap-1.5 font-bold text-glacier underline-offset-4 hover:underline">
                      <ExternalLink aria-hidden="true" className="size-4" />
                      Open in {storeName(w.url)}
                    </a>
                  ) : (
                    <p className="ml-10 text-[13px] text-slate">No link: an idea to surprise them with.</p>
                  )}
                </li>
              ))}
            </ol>
          )}
        </Card>
        <GiftStatusCard group={group} giftee={giftee} onChange={giftStatus => setGiftee({ ...giftee, giftStatus })} />
      </div>
      <div className="grid gap-5">
        {ship && giftee.address && <AddressCard address={giftee.address} />}
        {ship && !giftee.address && group.status !== "REVEALED" && (
          <Card className="flex items-start gap-3">
            <MapPin aria-hidden="true" className="mt-1 size-5 shrink-0 text-glacier" />
            <p className="text-slate">{giftee.displayName} hasn&apos;t added a delivery address yet. Check back soon.</p>
          </Card>
        )}
        {ship ? (
          <Checklist groupId={group.id} />
        ) : (
          <Card className="grid gap-1">
            <SectionTitle>Swapping in person</SectionTitle>
            <p className="text-slate">Wrap it, write “From your Secret Santa” on the tag, and bring it to the get-together.</p>
          </Card>
        )}
      </div>
    </div>
  );
}

function Reveal({ group }: { group: Group }) {
  const giftee = useApi(`giftee:${group.id}`, () =>
    api.myGiftee({ groupId: group.id }).then(g => {
      stashNotice(group.id, g.notice);
      return g;
    }),
  );
  // null until the box is open; "animated" delays the details until the unwrap settles.
  const [revealed, setRevealed] = useState<null | "instant" | "animated">(null);
  // After an animated unwrap, mount the details once the card's spring has settled (~650 ms),
  // so their first render doesn't land on the busiest frames of the reveal.
  const settle = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(settle.current), []);
  const onRevealed = (animated: boolean) => {
    if (!animated) return setRevealed("instant");
    // A transition lets React split the details' render around animation frames.
    settle.current = window.setTimeout(() => startTransition(() => setRevealed("animated")), 650);
  };
  const reduce = useReducedMotion() ?? false;

  if (giftee.error && !giftee.data) {
    const locked = isApiError(giftee.error) && giftee.error.code === "GROUP_LOCKED";
    return <ErrorState error={giftee.error} title={locked ? "Not quite yet" : "We couldn't open your gift"} onRetry={giftee.reload} />;
  }
  if (!giftee.data) return <CardsSkeleton cards={2} label="Wrapping your giftee" />;
  const g = giftee.data;

  return (
    <div className="grid gap-5">
      <NoticeBanner groupId={group.id} />
      <section aria-label="Your giftee" className="frosted overflow-hidden !bg-gradient-to-b from-ice-100 via-frost to-white">
        {/* Keyed per giftee: after a dropout repair the Santa unwraps their new giftee. */}
        <GiftReveal
          name={g.displayName}
          storageKey={`santa:unwrapped:${group.id}:${g.displayName}`}
          onRevealed={onRevealed}
        />
      </section>
      {revealed && (
        <motion.div
          initial={reduce || revealed === "instant" ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.4, delay: reduce ? 0 : 0.25 }}
        >
          <GifteeDetails group={group} giftee={g} setGiftee={next => giftee.setData(next)} />
        </motion.div>
      )}
    </div>
  );
}

export default function GifteePage() {
  const { data: group, reload } = useGroupContext();
  if (!group) return null;
  return (
    <Screen wide className="grid gap-5">
      <div>
        <h1 className="font-display text-[28px] leading-[34px] font-semibold">My giftee</h1>
        <p className="text-slate">{group.name}</p>
      </div>
      {group.status === "OPEN" ? (
        <Card>
          <EmptyState
            title="Waiting for the draw"
            action={
              <Button variant="secondary" size="sm" onClick={reload}>
                Check again
              </Button>
            }
          >
            Names are drawn on {formatIstLong(new Date(group.lockAt))}, or earlier if the organiser starts the draw. Your giftee will be wrapped and waiting here.
          </EmptyState>
        </Card>
      ) : (
        <Reveal group={group} />
      )}
    </Screen>
  );
}
