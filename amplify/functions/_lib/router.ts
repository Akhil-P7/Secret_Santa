import { conversation } from "./messages.ts";
import { operationInputs } from "../../../shared/schemas.ts";
import { runDraw } from "./draw.ts";
import { dropout } from "./dropout.ts";
import { myGiftee, progress } from "./delivery.ts";
import { actions } from "./actions.ts";
import { entry } from "./groups.ts";
import { get, conflict, commit, put } from "./db.ts";
import { active, authorize, check, Failure, type Op } from "./policy.ts";

type Event = { identity?: { sub?: string }; fieldName?: string; info?: { fieldName?: string }; arguments: unknown };
export type Input = { [K in Op]: { op: K; args: ReturnType<typeof operationInputs[K]["parse"]> } }[Op];

async function dispatch(input: Input, sub: string) {
  const { op, args } = input;
  switch (input.op) {
    case "createGroup": case "listMyGroups": case "joinGroup": case "getGroupByInvite": return entry(input,sub);
  }
  check("groupId" in args);
  active(await get("Membership",args.groupId,sub));
  const group = authorize(op, await get("Group",args.groupId),sub);
  // Anchor the membership check to the version that the write will condition on.
  const member = active(await get("Membership",args.groupId,sub));
  check(group.id === args.groupId, "GROUP_NOT_FOUND");
  if (input.op==="runDraw") return runDraw(group,input.args.requestId);
  if (op==="myGiftee") return myGiftee(group,sub);
  if(input.op==="removeMember") return dropout(group,input.args.userId);
  if(op==="leaveGroup" && group.status==="DRAWN") return dropout(group,sub);
  if(input.op==="updateGiftStatus") return progress(group,sub,input.args.status,input.args.chosenWishId);
  if(op==="markGiftReceived") {
    check(group.status==="DRAWN","GROUP_LOCKED");
    await commit(group,[put("Membership",{...member,giftReceived:true})]);
    return {ok:true};
  }
  if (["revealSanta","askQuestion","answerQuestion","listQuestions","listMyQuestions"].includes(op)) {
    return conversation(input,group,sub);
  }
  return actions(input,group,member);
}

export function router(fields: readonly Op[]) {
  return async (event: Event) => {
    try {
      const sub = event.identity?.sub;
      check(typeof sub === "string" && sub.trim(), "NOT_SIGNED_IN");
      // Amplify's generated Lambda VTL puts fieldName on the payload itself.
      const op = (event.fieldName ?? event.info?.fieldName) as Op;
      check(fields.includes(op));
      const parsed = operationInputs[op].safeParse(event.arguments ?? {});
      check(parsed.success);
      const input = { op, args: parsed.data } as Input;
      for (let attempt = 0; ; attempt++) {
        try {
          const data = await dispatch(input, sub);
          return { code: null, message: null, data };
        } catch (e) {
          if (!conflict(e) && !(e instanceof Failure && e.code==="CONFLICT")) throw e;
          if (attempt === 3) throw new Failure("CONFLICT");
          await new Promise(resolve => setTimeout(resolve, (25 + Math.random() * 75) * 2 ** attempt));
        }
      }
    } catch (e) {
      if (e instanceof Failure) return { code: e.code, message: e.message, data: e.details };
      // Do not propagate SDK exceptions, which can include user data.
      throw new Error("Operation failed");
    }
  };
}
