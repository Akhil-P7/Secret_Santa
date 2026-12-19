import { SchedulerClient, CreateScheduleCommand } from "@aws-sdk/client-scheduler";
import {test} from "node:test";
import assert from "node:assert/strict";
import { DynamoDBClient, type AttributeValue, type TransactWriteItem } from "@aws-sdk/client-dynamodb";
import {concurrency} from "./concurrency.ts";
import {privacy} from "./privacy.ts";
import {address, wish, form, type Account} from "./sandbox.ts";
import {handler as groups} from "../amplify/functions/groups/handler.ts";
import {handler as wishlist} from "../amplify/functions/wishlist/handler.ts";
import {handler as preferences} from "../amplify/functions/preferences/handler.ts";
import {handler as exchange} from "../amplify/functions/exchange/handler.ts";
import {handler as delivery} from "../amplify/functions/delivery/handler.ts";
import {handler as messages} from "../amplify/functions/messages/handler.ts";

type Row=Record<string,AttributeValue>;
const sort:Record<string,string>={Membership:"userId",Exclusion:"giverId#receiverId",Wish:"userId#rank",
  Assignment:"giverId",BudgetVote:"userId",DeliveryAddress:"userId",Question:"id"};
const key=(table:string,row:Row)=>table+"|"+(table==="Group"?row.id.S:row.groupId.S+"|"+row[sort[table]].S);

// Simulate only the SDK commands our data layer issues. Live scripts also verify DynamoDB and AppSync behavior.
function memory() {
  let items=new Map<string,Row>();
  for(const table of ["Group",...Object.keys(sort)]) process.env[table.toUpperCase()+"_TABLE"]=table;
  return async (cmd:{input:{TableName:string,Key:Row,ExpressionAttributeValues:Row,IndexName?:string,TransactItems?:TransactWriteItem[]}})=>{
    const {TableName:t,Key,ExpressionAttributeValues:values,IndexName,TransactItems}=cmd.input;
    if(Key) return {Item:items.get(key(t,Key))};
    if(!TransactItems) return {Items:[...items].filter(([k,v])=>k.startsWith(t+"|") &&
      v[IndexName?"userId":"groupId"].S===values[":v"].S).map(([,v])=>v)};
    const next=new Map(items);
    const fail=()=>{throw Object.assign(Error("condition"),{name:"ConditionalCheckFailedException"});};
    for(const {Put,Delete,Update} of TransactItems) {
      if(Update) {
        const k=key("Group",Update.Key!);
        const row={...items.get(k)};
        const v=Update.ExpressionAttributeValues!;
        if(row.version.N!==v[":v"].N || row.status.S!==v[":s"].S) fail();
        row.version={N:String(Number(row.version.N)+1)};
        for(const [alias,name] of Object.entries(Update.ExpressionAttributeNames!)) {
          if(alias.startsWith("#k")) row[name]=v[":a"+alias.slice(2)];
        }
        next.set(k,row);
      } else {
        const k=key((Put??Delete)!.TableName!,Put?.Item??Delete!.Key!);
        const guard=(Put??Delete)!.ConditionExpression;
        if(guard?.startsWith("attribute_not_exists(")) {
          const field=guard.slice("attribute_not_exists(".length,-1);
          if(items.get(k)?.[field]!==undefined) fail();
        }
        if(guard?.includes(":free") && items.get(k)?.lockedBySanta.BOOL!==false) fail();
        if(Put) next.set(k,Put.Item!);
        else next.delete(k);
      }
    }
    items=next;
    return {};
  };
}

test("exercise all six routers with conditional in-memory writes",async t=>{
  t.mock.method(DynamoDBClient.prototype,"send",memory());
  const timers:CreateScheduleCommand[]=[];
  t.mock.method(SchedulerClient.prototype,"send",async (cmd:CreateScheduleCommand)=>{
    timers.push(cmd);
    return {};
  });
  const routes:Record<string,typeof groups>={
    createGroup:groups,
    getGroup:exchange as typeof groups,
    getGroupByInvite:groups,
    listMyGroups:groups,
    listGroupMembers:groups,
    updateDisplayName:groups,
    joinGroup:groups,
    createWish:wishlist,
    updateWish:wishlist,
    deleteWish:wishlist,
    listMyWishes:wishlist,
    saveAddress:wishlist,
    getMyAddress:wishlist,
    castBudgetVote:preferences,
    getBudgetSummary:preferences,
    listExclusions:preferences,
    addExclusion:preferences,
    removeExclusion:preferences,
    runDraw:exchange as typeof groups,
    leaveGroup:exchange as typeof groups,
    removeMember:exchange as typeof groups,
    myGiftee:delivery,
    updateGiftStatus:delivery,
    markGiftReceived:delivery,
    revealSanta:delivery,
    listQuestions:messages,
    listMyQuestions:messages,
    askQuestion:messages,
    answerQuestion:messages,
  };
  const users:Account[]=Array.from({length:5},(_,i)=>{
    const sub="person"+i;
    return {sub,name:"Test"+i,async call(op,args={},expected){
      const res=await routes[op]({identity:{sub},fieldName:op,arguments:args});
      assert.equal(res.code,expected??null,op+" returned "+res.code);
      return res.data;
    }};
  });
  const [organiser,second,third]=users;
  const {id,inviteCode}=await organiser.call("createGroup",form()) as {id:string,inviteCode:string};
  const group={groupId:id};
  await second.call("joinGroup",{inviteCode});
  const tooSmall=await organiser.call("runDraw",{...group,requestId:"two"},"VALIDATION");
  assert.deepEqual(tooSmall,{code:"NOT_ENOUGH_MEMBERS",minimum:3,activeCount:2});
  const before=await organiser.call("getGroup",group) as {sentCount:number,memberCount:number};
  assert.deepEqual([before.memberCount,before.sentCount],[2,0]);
  const preview=await third.call("getGroupByInvite",{inviteCode,code:inviteCode},"VALIDATION");
  assert.equal(preview,null);
  await second.call("castBudgetVote",{...group,amount:41});
  await second.call("saveAddress",{...group,address});
  await second.call("createWish",{...group,wish});
  await organiser.call("leaveGroup",group,"ORGANISER_CANNOT_LEAVE");
  await second.call("leaveGroup",group);
  await second.call("getGroup",group,"NOT_MEMBER");
  const remaining=await organiser.call("getGroup",group) as {memberCount:number};
  assert.equal(remaining.memberCount,1);
  assert.deepEqual(await organiser.call("runDraw",{...group,requestId:"left"},"VALIDATION"),
    {code:"NOT_ENOUGH_MEMBERS",minimum:3,activeCount:1});
  await second.call("joinGroup",{inviteCode});
  assert.equal(await second.call("getMyAddress",group),null);
  assert.deepEqual(await second.call("listMyWishes",group),[]);
  assert.deepEqual(await organiser.call("getBudgetSummary",group),{voteCount:0,myVote:null});
  await third.call("joinGroup",{inviteCode});
  const pair={...group,giverId:organiser.sub,receiverId:third.sub};
  await organiser.call("addExclusion",{...pair,bothWays:true});
  await organiser.call("runDraw",{...group,requestId:"blocked"},"DRAW_IMPOSSIBLE");
  await organiser.call("removeExclusion",pair);
  for(const user of users.slice(0,3)){
    await user.call("updateDisplayName",{...group,displayName:user.name});
    await user.call("saveAddress",{...group,address});
    await user.call("createWish",{...group,wish:{...wish,priceInr:100}});
  }
  await organiser.call("castBudgetVote",{...group,amount:30});
  await third.call("castBudgetVote",{...group,amount:41});
  assert.deepEqual(await second.call("getBudgetSummary",group),{voteCount:2,myVote:null});
  await organiser.call("runDraw",{...group,requestId:"valid"});
  const view=await organiser.call("myGiftee",group) as {displayName:string,wishes:unknown[],budgetInr:number};
  assert.deepEqual(view.wishes,[]);
  assert.equal(view.budgetInr,35);
  const recipient=users.find(u=>u.name===view.displayName)!;
  await organiser.call("updateGiftStatus",{...group,status:"SENT"},"VALIDATION");
  await organiser.call("updateGiftStatus",{...group,status:"BOUGHT"});
  await organiser.call("updateGiftStatus",{...group,status:"SENT"});
  await recipient.call("saveAddress",{...group,address},"ADDRESS_LOCKED");
  const sent=await organiser.call("getGroup",group) as {sentCount:number,memberCount:number};
  assert.deepEqual([sent.memberCount,sent.sentCount],[3,1]);
  const hidden=await second.call("getGroup",group) as object;
  assert.ok(!("sentCount" in hidden) && !("memberCount" in hidden));
  await recipient.call("markGiftReceived",group);
  assert.equal((await recipient.call("getGroup",group) as {giftReceived:boolean}).giftReceived,true);
  assert.equal(timers[0].input.ActionAfterCompletion,"DELETE");
  assert.equal(JSON.parse(timers[0].input.Target!.Input!).scheduledDraw,id);
  await organiser.call("revealSanta",group,"GROUP_LOCKED");
  const q=await organiser.call("askQuestion",{...group,direction:"TO_GIFTEE",text:"Size?"}) as {id:string};
  await organiser.call("answerQuestion",{...group,id:q.id,answer:"Fake"},"VALIDATION");
  const response=await recipient.call("answerQuestion",{...group,id:q.id,answer:"XL"});
  assert.deepEqual(response,{id:q.id,direction:"TO_GIFTEE",text:"Size?",answer:"XL"});
  const outside=users.slice(1,3).find(u=>u!==recipient)!;
  assert.deepEqual(await outside.call("listMyQuestions",group),[]);
  assert.deepEqual(await organiser.call("listQuestions",group),[response]);
  const fresh=await organiser.call("createGroup",form()) as {id:string,inviteCode:string};
  for(const person of [second,third]) await person.call("joinGroup",{inviteCode:fresh.inviteCode});
  await assert.rejects(exchange({scheduledDraw:fresh.id}),/Scheduled draw failed/);
  const original=Date.now;
  const clock=t.mock.method(Date,"now",()=>original()+8_000_000);
  assert.deepEqual(await recipient.call("revealSanta",group),{displayName:organiser.name});
  const race=await Promise.all([exchange({scheduledDraw:fresh.id}),organiser.call("runDraw",{groupId:fresh.id,requestId:"automatic-race"})]);
  assert.deepEqual(race[0],race[1]);
  clock.mock.restore();
  const other=await users[0].call("createGroup",form()) as {id:string,inviteCode:string};
  const scope={groupId:other.id};
  for (const user of users.slice(1)) await user.call("joinGroup",{inviteCode:other.inviteCode});
  await organiser.call("updateDisplayName",{...scope,displayName:"Same"});
  await second.call("updateDisplayName",{...scope,displayName:"Same"});
  const roster=await organiser.call("listGroupMembers",scope) as {userId:string,isMe:boolean}[];
  assert.deepEqual(roster.filter(m=>m.isMe).map(m=>m.userId),[organiser.sub]);
  assert.equal(roster.length,5);
  const friendRoster=await second.call("listGroupMembers",scope) as {isMe:boolean}[];
  assert.deepEqual(friendRoster.map(m=>m.isMe),roster.map(m=>m.userId===second.sub));
  assert.ok(friendRoster.every(m=>!("userId" in m)));
  assert.deepEqual(await organiser.call("listExclusions",scope),[]);
  await second.call("createWish",{...scope,wish});
  await second.call("updateWish",{...scope,wish:{...wish,title:"New"}});
  await second.call("deleteWish",{...scope,rank:1});
  await organiser.call("runDraw",{...scope,requestId:"organiser-removal"});
  await organiser.call("removeMember",{...scope,userId:users[4].sub});
  await users[4].call("myGiftee",scope,"NOT_MEMBER");
  const notices=await Promise.all(users.slice(0,4).map(u=>u.call("myGiftee",scope))) as {notice:string|null}[];
  assert.equal(notices.filter(v=>v.notice).length,1);
  const changed=users[notices.findIndex(v=>v.notice)];
  assert.equal((await changed.call("myGiftee",scope) as {notice:string|null}).notice,null);
  await concurrency(users);
  await privacy(users);
  assert.equal((await groups({fieldName:"listMyGroups",arguments:{}})).code,"NOT_SIGNED_IN");
  assert.equal((await groups({identity:{sub:"x"},arguments:{fieldName:"listMyGroups"}})).code,"VALIDATION");
  assert.equal((await groups({identity:{sub:"x"},info:{fieldName:"listMyGroups"},arguments:{}})).code,null);
  assert.equal((await groups({info:{fieldName:"runDraw"},identity:{sub:"x"},arguments:{}})).code,"VALIDATION");
});
