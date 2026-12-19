import type { Group } from "../../data/tables.ts";
import { commit, get, put } from "./db.ts";
import { active, check, Failure } from "./policy.ts";
import { addressView, wishView } from "./actions.ts";

export async function myGiftee(g: Group, sub: string) {
  check(g.drawId && g.budgetInr,"GROUP_LOCKED");
  const a=await get("Assignment",g.id,sub);
  check(a && a.drawId===g.drawId,"GROUP_LOCKED");
  const id=a.receiverId;
  const [receiver,address,slots]=await Promise.all([
    get("Membership",g.id,id),
    g.exchangeMode==="SHIP" ? get("DeliveryAddress",g.id,id) : undefined,
    Promise.all([1,2,3].map(rank=>get("Wish",g.id,id+"#"+rank))),
  ]);
  // Recheck after reading sensitive payloads, since a repair may have rerouted the giver.
  if (a.notice) await commit(g,[put("Assignment",{...a,notice:undefined})]);
  else if ((await get("Group",g.id))?.version!==g.version) throw new Failure("CONFLICT");
  return {displayName:active(receiver).displayName, address:addressView(address),
    wishes:slots.flatMap(w=>w && w.priceInr<=g.budgetInr! ? [wishView(w)] : []),
    giftStatus:a.giftStatus,budgetInr:g.budgetInr,notice:a.notice ?? null};
}
