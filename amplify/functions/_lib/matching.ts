import { Constraints, draw, verify } from "../../../shared/draw.ts";
import type { Group, Membership, Exclusion, BudgetVote } from "../../data/tables.ts";
import { check, Failure } from "./policy.ts";

export function median(values: number[], min: number, max: number) {
  const sorted = values.length ? [...values].sort((a,b)=>a-b) : [min,max];
  const mid = Math.floor(sorted.length/2);
  return Math.floor((sorted[mid]+sorted[Math.floor((sorted.length-1)/2)])/2);
}

export function constraints(rules: Exclusion[]) {
  const c=new Constraints();
  for (const r of rules) {
    if (r.bothWays) c.forbidPair(r.giverId,r.receiverId);
    else c.forbid(r.giverId,r.receiverId);
  }
  return c;
}

export function plan(g: Group, members: Membership[], votes: BudgetVote[], rules: Exclusion[]) {
  const names=new Map(members.filter(m=>m.status==="ACTIVE").map(m=>[m.userId,m.displayName]));
  const ids=[...names.keys()];
  if (ids.length < 3) {
    throw new Failure("VALIDATION", {code:"NOT_ENOUGH_MEMBERS", minimum:3, activeCount:ids.length});
  }
  check(ids.length<=50,"GROUP_FULL");
  const c=constraints(rules);
  const result=draw(ids,c);
  if (!result.ok) {
    const display=(id:string)=>names.get(id)!;
    throw new Failure("DRAW_IMPOSSIBLE",{blockedGivers:result.blockedGivers.map(display),
      reachableReceivers:result.reachableReceivers.map(display)});
  }
  check(verify(result.assignment,ids,c)===null);
  const amounts=votes.filter(v=>names.has(v.userId)).map(v=>v.amountInr);
  return { assignment:result.assignment, budgetInr:median(amounts,g.budgetMinInr,g.budgetMaxInr) };
}
