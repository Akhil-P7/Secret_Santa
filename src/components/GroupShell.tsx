"use client";

import { Gift, Home, ListChecks, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, type ReactNode } from "react";
import { useGroup, type Loadable } from "@/lib/hooks";
import type { Group } from "@/lib/types";
import { useAppState } from "./AppState";
import MemberArea from "./MemberArea";
import { CardsSkeleton, ErrorState } from "./States";

type GroupCtx = Loadable<Group> & { groupId: string };
const Ctx = createContext<GroupCtx | null>(null);

export function useGroupContext() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useGroupContext must be used inside GroupShell");
  return v;
}

const tabs = [
  { path: "", label: "Home", Icon: Home },
  { path: "/wishes", label: "My wishes", Icon: ListChecks },
  { path: "/giftee", label: "My giftee", Icon: Gift },
  { path: "/members", label: "Members", Icon: Users },
];

function GroupNav({ groupId, variant }: { groupId: string; variant: "bottom" | "top" }) {
  const pathname = usePathname();
  const base = `/g/${encodeURIComponent(groupId)}`;
  const items = tabs.map(t => {
    const href = `${base}${t.path}`;
    const active = t.path === "" ? pathname === base : pathname.startsWith(href);
    return { ...t, href, active };
  });

  if (variant === "top") {
    return (
      <nav aria-label="Group" className="mx-auto mb-6 hidden max-w-[1100px] px-6 lg:block">
        <ul className="frosted inline-flex gap-1 !rounded-full p-1.5">
          {items.map(({ href, label, Icon, active }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[15px] font-bold ${active ? "bg-glacier text-white" : "text-slate hover:bg-ice-100 hover:text-midnight"}`}
              >
                <Icon aria-hidden="true" className="size-4" strokeWidth={2} />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    );
  }

  return (
    <nav aria-label="Group" className="fixed inset-x-0 bottom-0 z-30 px-3 pb-[max(env(safe-area-inset-bottom),10px)] lg:hidden">
      <ul className="frosted mx-auto grid max-w-[480px] grid-cols-4 !rounded-[26px] px-1 py-1.5 !shadow-frost-lg">
        {items.map(({ href, label, Icon, active }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-[20px] text-[12px] leading-4 font-bold ${active ? "text-glacier" : "text-slate hover:text-midnight"}`}
            >
              <span className={`grid h-7 w-12 place-items-center rounded-full ${active ? "bg-ice-100" : ""}`}>
                <Icon aria-hidden="true" className="size-5" strokeWidth={active ? 2.25 : 1.75} />
              </span>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Inner({ groupId, children }: { groupId: string; children: ReactNode }) {
  const group = useGroup(groupId);
  const { setCurrentGroup } = useAppState();

  useEffect(() => {
    if (group.data) setCurrentGroup({ id: group.data.id, name: group.data.name });
    return () => setCurrentGroup(null);
  }, [group.data, setCurrentGroup]);

  return (
    <Ctx.Provider value={{ ...group, groupId }}>
      <GroupNav groupId={groupId} variant="top" />
      <div className="pb-28 lg:pb-12">
        {group.error && !group.data ? (
          <main className="mx-auto max-w-[560px] px-4 pt-6">
            <ErrorState error={group.error} onRetry={group.reload} title="We couldn't open this group" />
          </main>
        ) : !group.data ? (
          <main className="mx-auto max-w-[560px] px-4 pt-6">
            <CardsSkeleton cards={3} label="Loading your group" />
          </main>
        ) : (
          children
        )}
      </div>
      <GroupNav groupId={groupId} variant="bottom" />
    </Ctx.Provider>
  );
}

export default function GroupShell({ groupId, children }: { groupId: string; children: ReactNode }) {
  return (
    <MemberArea>
      <Inner groupId={groupId}>{children}</Inner>
    </MemberArea>
  );
}
