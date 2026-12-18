import Link from "next/link";
import Screen from "@/components/Screen";
import { buttonClass } from "@/components/Button";

export default function GroupsPage() {
  return (
    <Screen title="My groups">
      <p className="mb-5 text-slate">Groups you create or join will appear here.</p>
      <Link className={buttonClass()} href="/groups/new">Create a group</Link>
    </Screen>
  );
}
