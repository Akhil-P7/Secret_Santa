import { randomUUID } from "node:crypto";
import type { Group, Question } from "../../data/tables";
import type { Input } from "./router.ts";
import { commit, get, put, rows } from "./db.ts";
import { active, check, Failure } from "./policy.ts";

function view({id,direction,text,answer}:Question) {
  return {id,direction,text,answer:answer??null};
}

export async function conversation(input: Input, g:Group, sub:string) {
  check(g.drawId,"GROUP_LOCKED");
  const groupId=g.id;
  const pairs=await rows("Assignment",groupId);
  const incoming=pairs.find(a=>a.receiverId===sub);
  const outgoing=pairs.find(a=>a.giverId===sub);
  check(incoming && outgoing,"NOT_MEMBER");
  if(input.op==="revealSanta") {
    check(Date.parse(g.revealAt)<=Date.now(),"GROUP_LOCKED");
    const santa=active(await get("Membership",groupId,incoming.giverId));
    await unchanged(g);
    return {displayName:santa.displayName};
  }
  if(input.op==="askQuestion") {
    const {direction,text}=input.args;
    const {giverId,receiverId}=direction==="TO_GIFTEE"?outgoing:incoming;
    const q={id:randomUUID(),groupId,giverId,receiverId,direction,text};
    await commit(g,[put("Question",q,"attribute_not_exists(id)")]);
    return view(q);
  }
  // Only current pairs can access a thread, including after a dropout.
  const visible=(q:Question)=>[outgoing,incoming].some(a=>
    q.giverId===a.giverId && q.receiverId===a.receiverId);
  if(input.op==="answerQuestion") {
    const q=await get("Question",groupId,input.args.id);
    check(q && visible(q) && !q.answer &&
      (q.direction==="TO_GIFTEE"?q.receiverId:q.giverId)===sub);
    const updated={...q,answer:input.args.answer};
    await commit(g,[put("Question",updated,"attribute_not_exists(answer)")]);
    return view(updated);
  }
  const questions=await rows("Question",groupId);
  await unchanged(g);
  return questions.filter(visible).map(view);
}

async function unchanged(g:Group) {
  if ((await get("Group",g.id))?.version!==g.version) throw new Failure("CONFLICT");
}
