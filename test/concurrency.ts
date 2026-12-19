import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import {Constraints,verify} from "../shared/draw.ts";
import {sandbox,setup,wish,type Account} from "./sandbox.ts";

export async function concurrency(users:Account[]) {
  const group=await setup(users);
  for(const u of users) await u.call("createWish",{...group,wish});
  const draws=await Promise.all(Array.from({length:50},()=>users[0].call("runDraw",{...group,requestId:randomUUID()}))) as {drawId:string}[];
  assert.ok(draws[0].drawId);
  assert.equal(new Set(draws.map(d=>d.drawId)).size,1);
  async function validate(active:Account[]) {
    const pairs=new Map<string,string>();
    for(const u of active) {
      const v=await u.call("myGiftee",group) as {displayName:string};
      pairs.set(u.name,v.displayName);
    }
    assert.equal(verify(pairs,active.map(u=>u.name),new Constraints()),null);
    let next=active[0].name;
    const seen=new Set<string>();
    while(!seen.has(next)) { seen.add(next); next=pairs.get(next)!; }
    assert.equal(seen.size,active.length);
    return pairs;
  }
  await validate(users);
  await Promise.all(users.slice(-2).map(u=>u.call("leaveGroup",group)));
  const active=users.slice(0,-2);
  const pairs=await validate(active);
  const santa=active[0], giftee=active.find(u=>u.name===pairs.get(santa.name))!;
  const buy=async()=>{
    const view=await santa.call("myGiftee",group) as {wishes:{id:string}[]};
    return santa.call("updateGiftStatus",{...group,status:"BOUGHT",chosenWishId:view.wishes[0].id});
  };
  const chosen=(await santa.call("myGiftee",group) as {wishes:{id:string}[]}).wishes[0].id;
  const edit={...group,wish:{...wish,title:"Revised"}};
  const results=await Promise.allSettled([santa.call("updateGiftStatus",{...group,status:"BOUGHT",chosenWishId:chosen}),
    giftee.call("updateWish",edit)]);
  assert.equal(results.filter(r=>r.status==="fulfilled").length,1);
  const lost=results.find(r=>r.status==="rejected")!;
  assert.match(String(lost.reason),/WISH_LOCKED/);
  if(results[0].status==="rejected") await buy();
  await giftee.call("updateWish",edit,"WISH_LOCKED");
  await giftee.call("deleteWish",{...group,rank:1},"WISH_LOCKED");
}
if(process.argv[1]?.replaceAll("\\","/").endsWith("/concurrency.ts")) {
  await concurrency(await sandbox());
  console.log("PASS: 50 calls, one draw, two departures, valid loop, purchase lock");
}
