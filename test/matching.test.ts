import {test} from "node:test";
import assert from "node:assert/strict";
import { median, plan } from "../amplify/functions/_lib/matching.ts";
import type { Group, Membership, Exclusion } from "../amplify/data/tables.ts";

test("median floors the mean and uses a midpoint without votes",()=>{
  assert.equal(median([],10,21),15);
  assert.equal(median([10,12,11,20],10,21),11);
  assert.equal(median([200,1500,300],1,2000),300);
});

test("an impossible draw explains the problem using only display names",()=>{
  const members=["a","b","c"].map(userId=>({userId,displayName:userId.toUpperCase(),status:"ACTIVE"})) as Membership[];
  const rules=["b","c"].map(receiverId=>({receiverId,giverId:"a",bothWays:false})) as Exclusion[];
  assert.throws(()=>plan({} as Group,members,[],rules),{code:"DRAW_IMPOSSIBLE",details:{blockedGivers:["A"],reachableReceivers:[]}});
});
