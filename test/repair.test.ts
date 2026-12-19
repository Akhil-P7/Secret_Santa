import {test} from "node:test";
import assert from "node:assert/strict";
import {Constraints,removeParticipant,verify} from "../shared/draw.ts";

for(const bought of ["BOUGHT","SENT"] as const) {
  test("prefer an uncommitted swap over "+bought,()=>{
    const loop=new Map([["a","x"],["x","b"],["b","c"],["c","d"],["d","e"],["e","a"]]);
    const rules=new Constraints().forbid("a","b");
    const fixed=removeParticipant(loop,"x",rules,{
      giftStatus:new Map([["c",bought],["d","ASSIGNED"]]),rng:()=>0.999,
    });
    assert.deepEqual(fixed.changedGivers,["a","d"]);
    assert.equal(verify(fixed.assignment,["a","b","c","d","e"],rules),null);
  });
}
