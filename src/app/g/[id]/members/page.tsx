"use client";

import { DoorOpen, UserMinus, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Avatar from "@/components/Avatar";
import Button from "@/components/Button";
import Card from "@/components/Card";
import { StatusChip } from "@/components/Chip";
import ConfirmDialog from "@/components/Dialog";
import { useGroupContext } from "@/components/GroupShell";
import Screen from "@/components/Screen";
import { ErrorState, Skeleton } from "@/components/States";
import { api } from "@/lib/api";
import { friendlyMessage } from "@/lib/errors";
import { useApi } from "@/lib/hooks";
import type { Group, Member } from "@/lib/types";

function RemoveDialog({ group, member, onClose, onRemoved }: { group: Group; member: Member | null; onClose: () => void; onRemoved: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove() {
    if (!member?.userId) return;
    setBusy(true);
    setError(null);
    try {
      await api.removeMember({ groupId: group.id, userId: member.userId });
      onRemoved();
    } catch (e) {
      setError(friendlyMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <ConfirmDialog
      open={member !== null}
      title={`Remove ${member?.displayName ?? "this person"}?`}
      confirmLabel="Remove"
      confirmVariant="danger"
      busy={busy}
      error={error}
      onConfirm={remove}
      onClose={() => {
        setError(null);
        onClose();
      }}
    >
      {group.status === "OPEN" ? (
        <p>They&apos;ll leave the group before the draw, and their wishes and vote won&apos;t count.</p>
      ) : (
        <>
          <p>Names are already drawn, so we&apos;ll quietly fix the loop:</p>
          <ul className="ml-5 list-disc">
            <li>only one or two people&apos;s giftees will change,</li>
            <li>they get a gentle note, and nobody else is told,</li>
            <li>nobody learns who anyone else has.</li>
          </ul>
        </>
      )}
    </ConfirmDialog>
  );
}

function LeaveCard({ group }: { group: Group }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function leave() {
    setBusy(true);
    setError(null);
    try {
      await api.leaveGroup({ groupId: group.id });
      router.push("/groups");
    } catch (e) {
      setError(friendlyMessage(e));
      setBusy(false);
    }
  }

  return (
    <Card className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="font-bold">Can&apos;t take part after all?</h2>
        <p className="text-[15px] text-slate">You can leave. We&apos;ll sort out the draw without telling anyone why.</p>
      </div>
      <Button variant="danger" size="sm" onClick={() => setOpen(true)} icon={<DoorOpen aria-hidden="true" className="size-4" />}>
        Leave this group
      </Button>
      <ConfirmDialog
        open={open}
        title="Leave this group?"
        confirmLabel="Leave group"
        confirmVariant="danger"
        busy={busy}
        error={error}
        onConfirm={leave}
        onClose={() => setOpen(false)}
      >
        {group.status === "OPEN" ? (
          <p>You&apos;ll be taken out before the draw. Your wishes and vote won&apos;t count.</p>
        ) : (
          <p>Your Santa will get someone else and your giftee will get a new Santa. Only those one or two people are told, and nobody learns why.</p>
        )}
      </ConfirmDialog>
    </Card>
  );
}

export default function MembersPage() {
  const { data: group } = useGroupContext();
  const members = useApi(group ? `members:${group.id}` : null, () => api.listGroupMembers({ groupId: group!.id }));
  const [removing, setRemoving] = useState<Member | null>(null);
  if (!group) return null;

  const active = (members.data ?? []).filter(m => m.status === "ACTIVE");
  const canRemove = group.isOrganiser && group.status !== "REVEALED";

  return (
    <Screen wide className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-[28px] leading-[34px] font-semibold">Members</h1>
          <p className="text-slate">{group.name}</p>
        </div>
        <StatusChip status={group.status} />
      </div>

      <Card as="section" aria-labelledby="member-list" className="grid gap-4">
        <h2 id="member-list" className="flex items-center gap-2 font-bold">
          <Users aria-hidden="true" className="size-5 text-glacier" />
          {members.data ? `${active.length} ${active.length === 1 ? "person" : "people"}` : "People"}
        </h2>
        {members.error && !members.data ? (
          <ErrorState error={members.error} onRetry={members.reload} title="We couldn't load the members" />
        ) : !members.data ? (
          <ul role="status" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <span className="sr-only">Loading members…</span>
            {[0, 1, 2, 3].map(i => (
              <li key={i} className="flex items-center gap-3">
                <Skeleton className="size-11 !rounded-full" />
                <Skeleton className="h-5 w-32" />
              </li>
            ))}
          </ul>
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {active.map((m, i) => {
              const isOrganiser = m.userId !== undefined && m.userId === group.organiserId;
              return (
                <li key={m.userId ?? `${m.displayName}-${i}`} className="flex min-h-14 items-center gap-3 rounded-2xl bg-frost px-3 py-2">
                  <Avatar name={m.displayName} />
                  <span className="min-w-0 flex-1 truncate font-bold">
                    {m.displayName}
                    {m.isMe && <span className="font-normal text-slate"> (you)</span>}
                  </span>
                  {canRemove && m.userId && !isOrganiser && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setRemoving(m)}
                      aria-label={`Remove ${m.displayName}`}
                      className="!text-berry hover:!bg-berry/8"
                      icon={<UserMinus aria-hidden="true" className="size-4" />}
                    >
                      <span className="hidden min-[400px]:inline">Remove</span>
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        <p className="text-[13px] leading-[18px] text-slate">
          To keep the surprise, nobody sees who has added wishes, voted or been drawn.
        </p>
      </Card>

      {!group.isOrganiser && group.status !== "REVEALED" && <LeaveCard group={group} />}

      <RemoveDialog
        group={group}
        member={removing}
        onClose={() => setRemoving(null)}
        onRemoved={() => {
          setRemoving(null);
          members.reload();
        }}
      />
    </Screen>
  );
}
