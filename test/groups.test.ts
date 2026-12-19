import {test} from "node:test";
import assert from "node:assert/strict";
import { open, eligible, capacity, visibleMember, expiry } from "../amplify/functions/_lib/policy.ts";
import { groupCreationSchema, operationInputs } from "../shared/schemas.ts";
import type { Group, Membership } from "../amplify/data/tables.ts";

const g = {status:"OPEN",budgetMinInr:10,budgetMaxInr:100,lockAt:"2099-01-01T00:00:00Z",
  revealAt:"2099-01-02T00:00:00Z",exchangeMode:"SHIP"} as Group;
test("strict range, UTC cutoff and capacity",()=>{
  const form={name:"Test",budgetMinInr:10,budgetMaxInr:10,lockAt:g.lockAt,revealAt:g.revealAt,exchangeMode:"SHIP"};
  assert.equal(groupCreationSchema.safeParse(form).success,false);
  assert.ok(groupCreationSchema.safeParse({...form,budgetMaxInr:11}).success);
  open(g,Date.parse(g.lockAt)-1);
  assert.throws(()=>open(g,Date.parse(g.lockAt)),{code:"GROUP_LOCKED"});
  capacity(49);
  assert.throws(()=>capacity(50),{code:"GROUP_FULL"});
  assert.equal(expiry(g.revealAt),Date.parse("2099-01-09T00:00:00Z")/1000);
});
test("reject forged fields and out-of-range wishes",()=>{
  const wish={title:"Book",rank:1,priceInr:100};
  for (const invalid of [{rank:4},{priceInr:0.5},{lockedBySanta:false},{url:"http://bad.example"}]) {
    assert.ok(!operationInputs.createWish.safeParse({groupId:"g",wish:{...wish,...invalid}}).success);
  }
  eligible(100,g);
  assert.throws(()=>eligible(100,{...g,budgetInr:99}),{code:"OVER_BUDGET"});
  assert.ok(!operationInputs.updateDisplayName.safeParse({groupId:"g",displayName:"X",status:"ACTIVE"}).success);
  const m={displayName:"X",userId:"A",giftReceived:true,status:"ACTIVE"} as Membership;
  assert.deepEqual(visibleMember(m,false),{displayName:"X",status:"ACTIVE"});
});
