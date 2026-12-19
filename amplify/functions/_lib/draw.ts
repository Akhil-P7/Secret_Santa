import { randomUUID } from "node:crypto";
import type { Group } from "../../data/tables.ts";
import { commit, rows, put } from "./db.ts";
import { check } from "./policy.ts";
import { plan } from "./matching.ts";

export async function runDraw(g:Group,requestId:string) {
  if (g.drawId) return {drawId:g.drawId,budgetInr:g.budgetInr};
  check(g.status==="OPEN","GROUP_LOCKED");
  const groupId=g.id;
  const [members,votes,rules]=await Promise.all([rows("Membership",groupId),rows("BudgetVote",groupId),rows("Exclusion",groupId)]);
  const {assignment,budgetInr}=plan(g,members,votes,rules);
  const drawId=randomUUID();
  const writes=Array.from(assignment,([giverId,receiverId])=>put("Assignment",
    {groupId,giverId,receiverId,drawId,giftStatus:"ASSIGNED"},"attribute_not_exists(giverId)"));
  await commit(g,writes,{status:"DRAWN",budgetInr,drawId,drawRequestId:requestId});
  return {drawId,budgetInr};
}
