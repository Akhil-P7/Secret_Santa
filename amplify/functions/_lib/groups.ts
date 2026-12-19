import { schedule, cancel } from "./schedule.ts";
import { conflict } from "./db.ts";
import { randomBytes, randomUUID } from "node:crypto";
import type { Group, Membership } from "../../data/tables.ts";
import type { Input } from "./router.ts";
import { get, rows, transact, reserve, resolveInvite, commit, put } from "./db.ts";
import { check, open, publicGroup, capacity } from "./policy.ts";

function member(groupId: string, userId: string, displayName: string): Membership {
  return { groupId, userId, displayName, status: "ACTIVE", giftReceived: false };
}

export async function entry(input: Extract<Input,{op:"createGroup"|"listMyGroups"|"getGroupByInvite"|"joinGroup"}>, sub: string) {
  const { op, args } = input;
  if (op === "createGroup") {
    const form = args.group;
    const id = randomUUID();
    const inviteCode = randomBytes(8).toString("base64url").slice(0,10);
    const g: Group = { ...form, id, inviteCode, organiserId: sub, version: 1, status: "OPEN",
      lockAt: new Date(form.lockAt).toISOString(), revealAt: new Date(form.revealAt).toISOString() };
    open(g);
    const m = member(id,sub,"Organiser");
    // Schedule first. A failed scheduling call must not leave a group without a timer.
    await schedule(g);
    try {
      await transact([reserve(inviteCode,id), put("Group",g,"attribute_not_exists(id)"),
        put("Membership",m,"attribute_not_exists(userId)")]);
    } catch (e) {
      // Preserve a timer on an ambiguous timeout. It expires after its one invocation.
      if (conflict(e)) await cancel(id);
      throw e;
    }
    return publicGroup(g,m);
  }
  if (op === "listMyGroups") {
    const index = await rows("Membership",sub,true);
    const result = [];
    for (const {groupId} of index) {
      // The GSI can lag behind a leave.
      const m = await get("Membership",groupId,sub);
      if (m?.status !== "ACTIVE") continue;
      const g = await get("Group",groupId);
      if (g) result.push(publicGroup(g,m));
    }
    return result;
  }
  const code = op === "getGroupByInvite" ? args.code : args.inviteCode;
  const id = await resolveInvite(code);
  check(id,"GROUP_NOT_FOUND");
  const g = await get("Group",id);
  check(g && g.inviteCode === code,"GROUP_NOT_FOUND");
  if (op === "getGroupByInvite") {
    const m = await get("Membership",id,g.organiserId);
    check(m?.status === "ACTIVE","GROUP_NOT_FOUND");
    return { name:g.name, organiserDisplayName:m.displayName, status:g.status, lockAt:g.lockAt };
  }
  open(g);
  const members = await rows("Membership",id);
  const old = members.find(m=>m.userId === sub);
  if (old?.status === "ACTIVE") return publicGroup(g,old);
  capacity(members.filter(m=>m.status === "ACTIVE").length);
  const m = member(id,sub,old?.displayName ?? "Member " + (members.length+1));
  await commit(g,[put("Membership",m)],{},true);
  return publicGroup(g,m);
}
