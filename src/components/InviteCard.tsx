"use client";

import { Check, Copy, MessageCircle } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { inviteUrl } from "@/lib/format";
import Button, { buttonClass } from "./Button";

/** Invite link with Copy and "Share on WhatsApp" (a wa.me link with the message filled in). */
export default function InviteCard({ code, groupName, compact = false }: { code: string; groupName: string; compact?: boolean }) {
  const [url, setUrl] = useState(`/join/${encodeURIComponent(code)}`);
  const [copied, setCopied] = useState<"yes" | "no" | null>(null);
  const inputId = useId();

  useEffect(() => setUrl(inviteUrl(code)), [code]);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(null), 2500);
    return () => clearTimeout(t);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied("yes");
    } catch {
      const el = document.getElementById(inputId) as HTMLInputElement | null;
      el?.select();
      setCopied("no");
    }
  }

  const message = `You're invited to "${groupName}", our Secret Santa! 🎁 Join here: ${url}`;
  const wa = `https://wa.me/?text=${encodeURIComponent(message)}`;

  return (
    <div className="grid gap-3">
      {!compact && (
        <label htmlFor={inputId} className="text-[15px] font-bold">
          Invite link
        </label>
      )}
      <input
        id={inputId}
        readOnly
        value={url}
        aria-label={compact ? "Invite link" : undefined}
        onFocus={e => e.currentTarget.select()}
        className="min-h-12 w-full truncate rounded-2xl border-[1.5px] border-ice-200 bg-frost px-4 font-bold text-midnight tabular"
      />
      <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2">
        <Button
          variant="secondary"
          onClick={copy}
          icon={copied === "yes" ? <Check aria-hidden="true" className="size-4" /> : <Copy aria-hidden="true" className="size-4" />}
        >
          {copied === "yes" ? "Copied!" : "Copy link"}
        </Button>
        <a href={wa} target="_blank" rel="noopener noreferrer" className={buttonClass("primary")}>
          <MessageCircle aria-hidden="true" className="size-4" />
          Share on WhatsApp
        </a>
      </div>
      <p role="status" className="min-h-[18px] text-[13px] leading-[18px] text-slate">
        {copied === "yes" && "Link copied. Paste it in your group chat."}
        {copied === "no" && "Couldn't copy automatically. The link is selected: copy it from there."}
      </p>
    </div>
  );
}
