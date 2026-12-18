import Link from "next/link";
import Screen from "@/components/Screen";
import { buttonClass } from "@/components/Button";

export default async function GroupPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sections = [["wishes", "My wishes"], ["rules", "Draw rules"], ["giftee", "My giftee"], ["reveal", "Reveal day"]];
  return (
    <Screen title="Group home">
      <p className="mb-5 text-slate">Your group’s members, status and lock time will appear here.</p>
      <nav aria-label="Group" className="flex flex-wrap gap-3">
        {sections.map(([path, label]) => (
          <Link key={path} className={buttonClass("secondary")} href={`/g/${encodeURIComponent(id)}/${path}`}>{label}</Link>
        ))}
      </nav>
    </Screen>
  );
}
