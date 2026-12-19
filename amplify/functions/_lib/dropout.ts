import type { Group, Membership } from "../../data/tables.ts";
import { removeParticipant, verify } from "../../../shared/draw.ts";
import { constraints } from "./matching.ts";
import { active, check, Failure } from "./policy.ts";
import { commit, del, get, put, rows, type Write } from "./db.ts";

export async function dropout(g:Group, userId:string) {
  check(userId!==g.organiserId,"ORGANISER_CANNOT_LEAVE");
  check(g.status==="DRAWN","GROUP_LOCKED");
  const [all,assignments,rules]=await Promise.all([
    rows("Membership",g.id),rows("Assignment",g.id),rows("Exclusion",g.id),
  ]);
  const members=all.filter(m=>m.status==="ACTIVE");
  const leaving=active(members.find(m=>m.userId===userId));
  const remaining=members.filter(m=>m.userId!==userId);
  const c=constraints(rules);
  const pairs=new Map(assignments.map(a=>[a.giverId,a.receiverId]));
  if (verify(pairs,members.map(m=>m.userId),c)) throw new Failure("CONFLICT");
  const giftStatus=new Map(assignments.map(a=>[a.giverId,a.giftStatus]));
  const fix=removeParticipant(pairs,userId,c,{giftStatus});
  if (remaining.length<3 || !fix.ok || fix.changedGivers.length>2) {
    const names=(ids:string[])=>remaining.filter(m=>ids.includes(m.userId)).map(m=>m.displayName);
    throw new Failure("DRAW_IMPOSSIBLE",{
      blockedGivers:names(fix.blockedGivers ?? remaining.map(m=>m.userId)),
      reachableReceivers:names(fix.reachableReceivers ?? []),
    });
  }
  check(!verify(fix.assignment,remaining.map(m=>m.userId),c));
  const writes: Write[]=[del("Assignment",g.id,userId),put("Membership",{...leaving,status:"LEFT"}),
    del("DeliveryAddress",g.id,userId)];
  for (const giverId of fix.changedGivers) {
    const receiverId=fix.assignment.get(giverId)!;
    writes.push(put("Assignment",{groupId:g.id,giverId,receiverId,drawId:g.drawId!,giftStatus:"ASSIGNED",
      notice:"Your giftee changed. Check the new wishes and delivery details."}));
    // Invalidate receipt and purchase state for every newly assigned recipient.
    const recipient=remaining.find(m=>m.userId===receiverId) as Membership;
    if (recipient.giftReceived) writes.push(put("Membership",{...recipient,giftReceived:false}));
    for (const rank of [1,2,3]) {
      const wish=await get("Wish",g.id,receiverId+"#"+rank);
      if (wish?.lockedBySanta) writes.push(put("Wish",{...wish,lockedBySanta:false}));
    }
  }
  await commit(g,writes);
  return {ok:true};
}
