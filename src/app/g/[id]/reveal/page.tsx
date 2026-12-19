"use client";

import { CheckCircle2, Gift, HeartHandshake } from "lucide-react";
import { useState } from "react";
import Button from "@/components/Button";
import Card from "@/components/Card";
import Countdown from "@/components/Countdown";
import GiftReveal from "@/components/GiftReveal";
import { useGroupContext } from "@/components/GroupShell";
import Screen from "@/components/Screen";
import { CardsSkeleton, EmptyState, ErrorState, InlineError } from "@/components/States";
import { GiftBox } from "@/components/art";
import { api } from "@/lib/api";
import { isApiError } from "@/lib/errors";
import { formatDate } from "@/lib/format";
import { useApi } from "@/lib/hooks";
import type { Group } from "@/lib/types";

function ReceivedCard({ group, onDone }: { group: Group; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [done, setDone] = useState(group.giftReceived);

  async function mark() {
    setBusy(true);
    setError(null);
    try {
      await api.markGiftReceived({ groupId: group.id });
      setDone(true);
      onDone();
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="grid gap-3 text-center">
      {done ? (
        <p role="status" className="flex items-center justify-center gap-2 font-bold text-pine">
          <CheckCircle2 aria-hidden="true" className="size-5" />
          Gift received. Your Santa will be so pleased!
        </p>
      ) : (
        <>
          <p className="text-slate">Has your gift arrived? Let your Santa know it made it safely.</p>
          <InlineError error={error} />
          <Button onClick={mark} loading={busy} className="mx-auto w-full max-w-[280px]" icon={<Gift aria-hidden="true" className="size-4" />}>
            Gift received
          </Button>
        </>
      )}
    </Card>
  );
}

function SantaReveal({ group, onReceived }: { group: Group; onReceived: () => void }) {
  const santa = useApi(`santa:${group.id}`, () => api.revealSanta({ groupId: group.id }));
  if (santa.error && !santa.data) {
    const early = isApiError(santa.error) && santa.error.code === "GROUP_LOCKED";
    if (early) return <NotYet group={group} onReceived={onReceived} />;
    return <ErrorState error={santa.error} onRetry={santa.reload} title="We couldn't open the reveal" />;
  }
  if (!santa.data) return <CardsSkeleton cards={1} label="Unwrapping the reveal" />;
  return (
    <div className="grid gap-5">
      <section aria-label="Your Secret Santa" className="frosted overflow-hidden !bg-gradient-to-b from-ice-100 via-frost to-white">
        <GiftReveal name={santa.data.displayName} lead="Your Secret Santa was…" storageKey={`santa:revealed:${group.id}`} />
      </section>
      <ReceivedCard group={group} onDone={onReceived} />
    </div>
  );
}

function NotYet({ group, onReceived }: { group: Group; onReceived: () => void }) {
  return (
    <div className="grid gap-5">
      <Card className="grid justify-items-center gap-3 text-center">
        <GiftBox variant="reveal" size={84} />
        <h2 className="font-display text-2xl leading-8 font-semibold">Reveal day is {formatDate(group.revealAt)}</h2>
        <Countdown to={group.revealAt} prefix="Your Santa is revealed in" done="Any moment now" className="font-bold" />
        <p className="max-w-[36ch] text-slate">Until then, your Santa stays a secret. Not even the organiser knows.</p>
      </Card>
      {group.status === "DRAWN" && <ReceivedCard group={group} onDone={onReceived} />}
    </div>
  );
}

export default function RevealPage() {
  const { data: group, reload } = useGroupContext();
  if (!group) return null;
  return (
    <Screen className="grid gap-5">
      <div>
        <h1 className="flex items-center gap-2 font-display text-[28px] leading-[34px] font-semibold">
          <HeartHandshake aria-hidden="true" className="size-7 text-glacier" strokeWidth={1.75} />
          Reveal day
        </h1>
        <p className="text-slate">{group.name}</p>
      </div>
      {group.status === "OPEN" ? (
        <Card>
          <EmptyState title="The draw hasn't happened yet">Names are drawn on {formatDate(group.lockAt)}. Reveal day comes after that.</EmptyState>
        </Card>
      ) : group.status === "REVEALED" || Date.parse(group.revealAt) <= Date.now() ? (
        <SantaReveal group={group} onReceived={reload} />
      ) : (
        <NotYet group={group} onReceived={reload} />
      )}
    </Screen>
  );
}
