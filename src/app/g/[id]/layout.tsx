import type { ReactNode } from "react";
import GroupShell from "@/components/GroupShell";

export default async function GroupLayout({ children, params }: { children: ReactNode; params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <GroupShell groupId={decodeURIComponent(id)}>{children}</GroupShell>;
}
