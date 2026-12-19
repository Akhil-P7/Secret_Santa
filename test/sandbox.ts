import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {sessions} from "./identities.ts";
import {randomUUID} from "node:crypto";
import {operationInputs} from "../shared/schemas.ts";

type Op = keyof typeof operationInputs;
type Args = Record<string,unknown>;
export type Account = {name:string,sub:string,call:(op:Op,args?:Args,expected?:string)=>Promise<unknown>};
export const address={recipientName:"Test",line1:"Example",city:"Demo",state:"Example",pinCode:"123456"};
export const wish={rank:1,title:"Book",priceInr:10};
export function form(){
  return {group:{name:"Test "+randomUUID(),budgetMinInr:10,budgetMaxInr:100,
    lockAt:new Date(Date.now()+3600000).toISOString(),revealAt:new Date(Date.now()+7200000).toISOString(),exchangeMode:"SHIP"}};
}

// Authentication stays in memory. The local credential file never holds tokens.
export async function sandbox() {
  const {output:outputs,tokens}=await sessions();
  const endpoint=outputs.data.url;
  const source=readFileSync("amplify/data/resource.ts","utf8");
  const accounts:Account[]=tokens.map((token,i)=>{
    const claims=JSON.parse(Buffer.from(token.split(".")[1],"base64url").toString());
    assert.ok(claims.aud===outputs.auth.user_pool_client_id && claims.token_use==="id" && claims.exp>Date.now()/1000);
    return {name:"Member"+i,sub:claims.sub,async call(op,args={},expected){
      const kind=/^(get|list|myGiftee|reveal)/.test(op)?"query":"mutation";
      const def=source.split("  "+op+": a.")[1].split(".returns")[0];
      const vars=Object.keys(args);
      const types=vars.map(key=>{
        const field=def.split(key+": ")[1]?.split(/[,}]/)[0] ?? "";
        const type=field.includes("integer()") ? "Int" : field.includes("id()") ? "ID" :
          field.includes("boolean") ? "Boolean" : field.includes("a.ref") ?
          field.split('"')[1].replace(/Form$/,"FormInput") : "String";
        return "$"+key+":"+type+(key==="chosenWishId"?"":"!");
      });
      const wrap=(xs:string[])=>xs.length?"("+xs.join(",")+")":"";
      const query=kind+" Test"+wrap(types)+"{"+op+wrap(vars.map(k=>k+":$"+k))+"{code message data}}";
      const res=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json",Authorization:token},
        body:JSON.stringify({query,variables:args})});
      const result=await res.json();
      if (!res.ok) throw Error("AppSync HTTP "+res.status);
      if (result.errors?.length) {
        if (expected==="VALIDATION" && result.data?.[op] == null && result.errors.every((e:{message:string})=>/not defined|not supported|Unknown field|not in the input|not a field|invalid value|Unknown ?argument|not a defined field|not defined by type/i.test(e.message))) return;
        throw Error(op+" GraphQL failure: "+(result.errors[0].errorType ?? "unknown"));
      }
      const out=result.data[op];
      assert.equal(out.code ?? null,expected ?? null,op+" returned "+out.code);
      return typeof out.data==="string"?JSON.parse(out.data):out.data;
    }};
  });
  assert.equal(new Set(accounts.map(a=>a.sub)).size,accounts.length);
  return accounts;
}

export async function setup(accounts:Account[]) {
  const group=await accounts[0].call("createGroup",form()) as {id:string,inviteCode:string};
  for (const [i,user] of accounts.entries()) {
    if(i) await user.call("joinGroup",{inviteCode:group.inviteCode});
    await user.call("updateDisplayName",{groupId:group.id,displayName:user.name});
  }
  return {groupId:group.id};
}
