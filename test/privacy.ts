import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import {sandbox,setup,wish,address,form,type Account} from "./sandbox.ts";
import {operationInputs} from "../shared/schemas.ts";

export async function privacy([a,b,c,d]:Account[]) {
  const g=await setup([a,c,d]);
  await a.call("saveAddress",{...g,address});
  await a.call("castBudgetVote",{...g,amount:50});
  await a.call("createWish",{...g,wish});
  const pair={...g,giverId:a.sub,receiverId:c.sub};
  const attempts={
    getGroup:g,listGroupMembers:g,updateDisplayName:{...g,displayName:"Forged"},
    saveAddress:{...g,address},getMyAddress:g,castBudgetVote:{...g,amount:10},getBudgetSummary:g,
    createWish:{...g,wish},updateWish:{...g,wish},deleteWish:{...g,rank:1},listMyWishes:g,
    addExclusion:{...pair,bothWays:true},removeExclusion:pair,listExclusions:g,
    runDraw:{...g,requestId:randomUUID()},leaveGroup:g,removeMember:{...g,userId:a.sub},
    myGiftee:g,updateGiftStatus:{...g,status:"SENT"},markGiftReceived:g,revealSanta:g,
    askQuestion:{...g,direction:"TO_GIFTEE",text:"Hello"},answerQuestion:{...g,id:"test",answer:"No"},
    listQuestions:g,listMyQuestions:g,
  };
  assert.equal(Object.keys(attempts).length+4,Object.keys(operationInputs).length);
  for(const [op,args] of Object.entries(attempts)) await b.call(op as keyof typeof attempts,args,"NOT_MEMBER");
  const own=await b.call("createGroup",form()) as {id:string};
  assert.notEqual(own.id,g.groupId);
  const mine=await b.call("listMyGroups") as {id:string}[];
  assert.ok(!mine.some(row=>row.id===g.groupId));
  const {inviteCode}=await a.call("getGroup",g) as {inviteCode:string};
  const preview=await b.call("getGroupByInvite",{code:inviteCode}) as object;
  assert.deepEqual(Object.keys(preview).sort(),["name","organiserDisplayName"]);
  await a.call("runDraw",{...g,requestId:randomUUID()});
  await b.call("joinGroup",{inviteCode},"GROUP_LOCKED");
  await b.call("myGiftee",g,"NOT_MEMBER");
  await c.call("removeMember",{...g,userId:a.sub},"NOT_ORGANISER");
  await c.call("updateWish",{...g,wish:{...wish,lockedBySanta:false}},"VALIDATION");
  await c.call("updateDisplayName",{...g,displayName:"Fake",status:"ACTIVE"},"VALIDATION");
  await c.call("updateGiftStatus",{...g,status:"BOUGHT",giftStatus:"SENT",giverId:a.sub},"VALIDATION");
}
if(process.argv[1]?.replaceAll("\\","/").endsWith("/privacy.ts")) {
  await privacy(await sandbox());
  console.log("PASS: all operations, invitation preview and forged state");
}
