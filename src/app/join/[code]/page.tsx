"use client";

import { Lock, PartyPopper } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import Button, { buttonClass } from "@/components/Button";
import Screen from "@/components/Screen";
import { ErrorState, InlineError, Skeleton } from "@/components/States";
import { SnowyScene } from "@/components/art";
import { api } from "@/lib/api";
import { ApiError, isApiError } from "@/lib/errors";
import { INVITE_CODE } from "@/lib/format";
import { useApi } from "@/lib/hooks";

export default function JoinPage() {
  const params = useParams<{ code: string }>();
  const code = decodeURIComponent(params.code ?? "");
  const router = useRouter();
  // A malformed code can never match; say so without a round trip (the API would answer VALIDATION).
  const invite = useApi(`invite:${code}`, () =>
    INVITE_CODE.test(code) ? api.getGroupByInvite({ code }) : Promise.reject(new ApiError("GROUP_NOT_FOUND")),
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);

  async function join() {
    setBusy(true);
    setError(null);
    try {
      const group = await api.joinGroup({ inviteCode: code });
      router.push(`/g/${encodeURIComponent(group.id)}`);
    } catch (e) {
      setError(e);
      setBusy(false);
    }
  }

  if (invite.error) {
    const notFound = isApiError(invite.error) && invite.error.code === "GROUP_NOT_FOUND";
    return (
      <Screen className="pb-16">
        <ErrorState
          error={invite.error}
          title={notFound ? "That invite didn't work" : "We couldn't open the invite"}
          onRetry={notFound ? undefined : invite.reload}
        />
        <div className="mt-4 text-center">
          <Link href="/groups" className={buttonClass("ghost")}>
            Go to my groups
          </Link>
        </div>
      </Screen>
    );
  }

  return (
    <Screen className="pb-16">
      <section aria-labelledby="join-title" className="frosted overflow-hidden !p-0">
        <SnowyScene height={170} snowman />
        <div className="grid gap-4 px-6 pb-8 text-center">
          <p className="text-[15px] font-bold text-glacier-deep">You&apos;re invited to</p>
          {invite.data ? (
            <>
              <h1 id="join-title" className="font-display text-[30px] leading-9 font-semibold">
                {invite.data.name}
              </h1>
              <p className="text-slate">
                Organised by <strong className="text-midnight">{invite.data.organiserDisplayName}</strong>
              </p>
            </>
          ) : (
            <div role="status" className="grid justify-items-center gap-3">
              <span id="join-title" className="sr-only">
                Loading the invite…
              </span>
              <Skeleton className="h-9 w-3/4" />
              <Skeleton className="h-5 w-1/2" />
            </div>
          )}
          <p className="mx-auto max-w-[36ch] text-slate">
            Add up to 3 wishes, vote on the budget in private, and get a secret giftee when names are drawn.
          </p>
          {invite.data && (invite.data.status !== "OPEN" || Date.parse(invite.data.lockAt) <= Date.now()) ? (
            <p role="status" className="mx-auto flex max-w-[36ch] items-start gap-2 rounded-2xl bg-ice-100 px-4 py-3 text-left font-bold text-glacier-deep">
              <Lock aria-hidden="true" className="mt-1 size-4 shrink-0" />
              This group is locked, so it can&apos;t take new people. Ask the organiser about next year!
            </p>
          ) : (
            <>
          <InlineError error={error} />
          <Button
            onClick={join}
            loading={busy}
            disabled={!invite.data}
            className="mx-auto w-full max-w-[280px]"
            icon={<PartyPopper aria-hidden="true" className="size-4" />}
          >
            Join the fun
          </Button>
            </>
          )}
        </div>
      </section>
    </Screen>
  );
}
