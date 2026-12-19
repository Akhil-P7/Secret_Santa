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
  assert.deepEqual(Object.keys(preview).sort(),["lockAt","name","organiserDisplayName","status"]);
  assert.equal((preview as {status:string}).status,"OPEN");
  assert.ok(Number.isFinite(Date.parse((preview as {lockAt:string}).lockAt)));
  await a.call("runDraw",{...g,requestId:randomUUID()});
  const after=await b.call("getGroupByInvite",{code:inviteCode}) as {status:string};
  assert.equal(after.status,"DRAWN");
  await b.call("joinGroup",{inviteCode},"GROUP_LOCKED");
  const members=await c.call("listGroupMembers",g) as {isMe:boolean}[];
  assert.equal(members.filter(m=>m.isMe).length,1);
  assert.ok(members.every(m=>!("userId" in m)));
  const detail=await c.call("getGroup",g) as object;
  assert.ok(!("sentCount" in detail) && !("memberCount" in detail));
  await b.call("myGiftee",g,"NOT_MEMBER");
  await c.call("removeMember",{...g,userId:a.sub},"NOT_ORGANISER");
  await c.call("updateWish",{...g,wish:{...wish,lockedBySanta:false}},"VALIDATION");
  await c.call("updateDisplayName",{...g,displayName:"Fake",status:"ACTIVE"},"VALIDATION");
  await c.call("updateGiftStatus",{...g,status:"BOUGHT",giftStatus:"SENT",giverId:a.sub},"VALIDATION");
}
if(process.argv[1]?.replaceAll("\\","/").endsWith("/privacy.ts")) {
  const accounts=await sandbox();
  const started=performance.now();
  const operations=new Set<string>();
  const byOutcome:Record<string,number>={};
  let outsiderCalls=0;
  const measured=accounts.map((user,index):Account=>({
    ...user,
    async call(op,args,expected) {
      const result=await user.call(op,args,expected);
      if (expected) assert.ok(result == null,op+" returned data on rejection");
      // Exclude fixture creation by A, C and D. B creates its own isolated control group.
      if (index===1 || expected) {
        operations.add(op);
        if(index===1) outsiderCalls++;
        const bucket=expected??"allowed";
        byOutcome[bucket]=(byOutcome[bucket]??0)+1;
      }
      return result;
    },
  }));
  await privacy(measured);
  assert.equal(operations.size,Object.keys(operationInputs).length);
  console.log(JSON.stringify({operations:operations.size, outsiderCalls, byOutcome,
    elapsedMs:Math.round(performance.now()-started)}));
}
