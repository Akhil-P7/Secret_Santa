"use client";

import { LogOut, Settings, Snowflake } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { api } from "@/lib/api";
import { signOutUser, useAuthUser } from "@/lib/auth";
import { friendlyMessage } from "@/lib/errors";
import { useApi } from "@/lib/hooks";
import { useAppState } from "./AppState";
import Button from "./Button";
import Input from "./Input";
import Snowfall from "./Snowfall";
import { GiftBox } from "./art";

/** The visual switch inside the snow toggles. */
function Switch({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors duration-200 ${on ? "bg-glacier" : "bg-slate/45"}`}
    >
      <span className={`absolute size-5 rounded-full bg-white shadow transition-transform duration-200 ${on ? "translate-x-[18px]" : "translate-x-0.5"}`} />
    </span>
  );
}

function SnowToggle() {
  const { snow, setSnow } = useAppState();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={snow === true}
      aria-label="Let it snow"
      disabled={snow === null}
      onClick={() => setSnow(!snow)}
      className="frosted inline-flex min-h-11 items-center gap-2 !rounded-full px-3 text-[13px] font-bold text-midnight hover:bg-white"
    >
      <Snowflake aria-hidden="true" className="size-4 text-glacier" strokeWidth={2} />
      <span className="hidden min-[400px]:inline">Let it snow</span>
      <Switch on={snow === true} />
    </button>
  );
}

function DisplayNameForm({ groupId, groupName }: { groupId: string; groupName: string }) {
  const members = useApi(`members:${groupId}`, () => api.listGroupMembers({ groupId }));
  const mine = members.data?.find(m => m.isMe)?.displayName ?? "";
  const [name, setName] = useState<string | null>(null);
  const [state, setState] = useState<{ busy: boolean; msg: string | null; ok: boolean }>({ busy: false, msg: null, ok: false });
  const value = name ?? mine;

  async function submit(e: FormEvent) {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return setState({ busy: false, msg: "Please enter a name.", ok: false });
    setState({ busy: true, msg: null, ok: false });
    try {
      await api.updateDisplayName({ groupId, displayName: trimmed });
      setState({ busy: false, msg: "Saved.", ok: true });
    } catch (err) {
      setState({ busy: false, msg: friendlyMessage(err), ok: false });
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-2">
      <Input
        label="Your name in this group"
        hint={`Shown to everyone in ${groupName}.`}
        value={value}
        maxLength={40}
        autoComplete="name"
        onChange={e => setName(e.target.value)}
      />
      <div className="flex items-center gap-3">
        <Button type="submit" size="sm" loading={state.busy}>
          Save name
        </Button>
        {state.msg && (
          <p role="status" className={`text-sm font-bold ${state.ok ? "text-pine" : "text-berry"}`}>
            {state.msg}
          </p>
        )}
      </div>
    </form>
  );
}

function SettingsMenu() {
  const [open, setOpen] = useState(false);
  const { snow, setSnow, currentGroup } = useAppState();
  const user = useAuthUser();
  const router = useRouter();
  const panelId = useId();
  const wrap = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  async function signOut() {
    setOpen(false);
    await signOutUser();
    router.push("/");
  }

  return (
    <div ref={wrap} className="relative">
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label="Settings"
        onClick={() => setOpen(o => !o)}
        className="frosted grid size-11 place-items-center !rounded-full text-glacier hover:bg-white"
      >
        <Settings aria-hidden="true" className="size-5" strokeWidth={1.75} />
      </button>
      {open && (
        <div
          id={panelId}
          role="region"
          aria-label="Settings"
          className="frosted absolute right-0 top-[calc(100%+8px)] z-40 grid w-[min(88vw,320px)] gap-4 !bg-white p-5 shadow-frost-lg"
        >
          {user?.email && (
            <p className="text-[13px] leading-[18px] text-slate">
              Signed in as <span className="font-bold text-midnight break-all">{user.email}</span>
            </p>
          )}
          {currentGroup && <DisplayNameForm key={currentGroup.id} groupId={currentGroup.id} groupName={currentGroup.name} />}
          <button
            type="button"
            role="switch"
            aria-checked={snow === true}
            onClick={() => setSnow(!snow)}
            className="flex min-h-11 items-center justify-between gap-3 rounded-2xl px-1 text-left font-bold hover:bg-frost"
          >
            <span className="flex items-center gap-2">
              <Snowflake aria-hidden="true" className="size-4 text-glacier" />
              Falling snow
            </span>
            <Switch on={snow === true} />
          </button>
          {user && (
            <Button variant="secondary" onClick={signOut} icon={<LogOut aria-hidden="true" className="size-4" />}>
              Sign out
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

export default function Header() {
  const { snow } = useAppState();
  return (
    <>
      {snow && <Snowfall enabled />}
      <header className="relative z-30">
        <nav aria-label="Main" className="mx-auto flex max-w-[1100px] items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <Link href="/" className="flex min-h-11 items-center gap-2 rounded-full pr-2 text-midnight">
            <GiftBox size={30} />
            <span className="font-display text-[17px] leading-[19px] font-semibold sm:text-lg">
              Secret Santa,<span className="block italic text-glacier sm:inline"> Sorted</span>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <SnowToggle />
            <SettingsMenu />
          </div>
        </nav>
      </header>
    </>
  );
}
