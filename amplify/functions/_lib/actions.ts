import { randomUUID } from "node:crypto";
import type { Group, Membership, Wish, DeliveryAddress, Exclusion } from "../../data/tables.ts";
import type { Input } from "./router.ts";
import { commit, del, get, put, rows } from "./db.ts";
import { active, check, eligible, expiry, Failure, open, publicGroup, visibleMember } from "./policy.ts";

export const ack = { ok:true };
export function wishView(w: Wish) {
  const { id, rank, title, priceInr, url, notes, lockedBySanta } = w;
  return { id, rank, title, priceInr, url, notes, lockedBySanta };
}
export function addressView(a?: DeliveryAddress) {
  if (!a || a.expiresAt <= Date.now()/1000) return null;
  const {recipientName,line1,line2,landmark,city,state,pinCode} = a;
  return {recipientName,line1,line2,landmark,city,state,pinCode};
}
function ruleView({giverId,receiverId,bothWays}: Exclusion) {
  return {giverId,receiverId,bothWays};
}

export async function actions(input: Input, g: Group, m: Membership) {
  const {op,args} = input;
  const groupId = g.id, userId = m.userId;
  const organiser = g.organiserId === userId;
  switch(op) {
    case "getGroup": {
      const result = publicGroup(g,m);
      if (!organiser) return result;
      // The exchange router can count current assignments without granting the groups router access.
      const members = await rows("Membership", groupId);
      const activeIds = new Set(members.filter(row => row.status === "ACTIVE").map(row => row.userId));
      const assignments = g.drawId ? await rows("Assignment", groupId) : [];
      const sentCount = assignments.filter(row => row.drawId === g.drawId &&
        row.giftStatus === "SENT" && activeIds.has(row.giverId)).length;
      // A repair, shipment or membership change between queries requires a fresh snapshot.
      if ((await get("Group",groupId))?.version !== g.version) throw new Failure("CONFLICT");
      return { ...result, memberCount: activeIds.size, sentCount };
    }
    case "listGroupMembers":
      return (await rows("Membership",groupId)).map(row => ({
        ...visibleMember(row,organiser), isMe: row.userId === userId,
      }));
    case "updateDisplayName": {
      const row = {...m,displayName:args.displayName};
      await commit(g,[put("Membership",row)]);
      return visibleMember(row,organiser);
    }
    case "listMyWishes": {
      const wishes = await Promise.all([1,2,3].map(rank=>get("Wish",groupId,userId+"#"+rank)));
      return wishes.flatMap(w=>w ? [wishView(w)] : []);
    }
    case "createWish":
    case "updateWish":
    case "deleteWish": {
      const key = userId + "#" + (op==="deleteWish" ? args.rank : args.wish.rank);
      const old = await get("Wish",groupId,key);
      check(!old?.lockedBySanta,"WISH_LOCKED");
      check(op==="createWish" ? !old : old);
      const unlocked = "lockedBySanta = :free";
      if (op==="deleteWish") {
        await commit(g,[del("Wish",groupId,key,unlocked)]);
        return ack;
      }
      eligible(args.wish.priceInr,g);
      const row: Wish = { ...args.wish, groupId,userId, "userId#rank":key, id:randomUUID(), lockedBySanta:false };
      await commit(g,[put("Wish",row,old ? unlocked : "attribute_not_exists(userId)")]);
      return wishView(row);
    }
    case "getMyAddress":
    case "saveAddress": {
      check(g.exchangeMode==="SHIP");
      const expiresAt=expiry(g.revealAt);
      check(expiresAt>Date.now()/1000,"ADDRESS_LOCKED");
      if (g.status!=="OPEN") {
        const santa=(await rows("Assignment",groupId)).find(a=>a.receiverId===userId);
        check(santa && santa.giftStatus!=="SENT","ADDRESS_LOCKED");
      }
      if (op==="getMyAddress") return addressView(await get("DeliveryAddress",groupId,userId));
      await commit(g,[put("DeliveryAddress",{...args.address,groupId,userId,expiresAt})]);
      return args.address;
    }
    case "castBudgetVote":
      open(g);
      check(args.amount>=g.budgetMinInr && args.amount<=g.budgetMaxInr);
      await commit(g,[put("BudgetVote",{groupId,userId,amountInr:args.amount})],{},true);
      return {amount:args.amount};
    case "getBudgetSummary": {
      if (g.status!=="OPEN") return {budgetInr:g.budgetInr};
      const votes = await rows("BudgetVote",groupId);
      return {voteCount:votes.length,myVote:votes.find(v=>v.userId===userId)?.amountInr ?? null};
    }
    case "listExclusions":
      check(g.status==="OPEN","GROUP_LOCKED");
      return (await rows("Exclusion",groupId)).map(ruleView);
    case "removeExclusion":
    case "addExclusion": {
      check(g.status==="OPEN","GROUP_LOCKED");
      const {giverId,receiverId}=args;
      const key=giverId+"#"+receiverId;
      if (op==="removeExclusion") {
        await commit(g,[del("Exclusion",groupId,key)]);
        return ack;
      }
      active(await get("Membership",groupId,giverId));
      active(await get("Membership",groupId,receiverId));
      const rules=await rows("Exclusion",groupId);
      check(rules.length<30 || rules.some(r=>r["giverId#receiverId"]===key));
      const row={...args,"giverId#receiverId":key};
      await commit(g,[put("Exclusion",row)]);
      return ruleView(row);
    }
    case "leaveGroup": {
      check(!organiser,"ORGANISER_CANNOT_LEAVE");
      check(g.status==="OPEN","GROUP_LOCKED");
      await commit(g,[put("Membership",{...m,status:"LEFT"}),del("BudgetVote",groupId,userId),
        del("DeliveryAddress",groupId,userId),...[1,2,3].map(rank=>del("Wish",groupId,userId+"#"+rank))]);
      return ack;
    }
    default: throw new Failure("NOT_IMPLEMENTED");
  }
}
