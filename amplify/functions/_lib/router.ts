import { operationInputs } from "../../../shared/schemas";
import { get, conflict } from "./db";
import { active, authorize, check, Failure, type Op } from "./policy";

type Event = { identity?: { sub?: string }; info?: { fieldName?: string }; arguments: unknown };
export type Input = { [K in Op]: { op: K; args: ReturnType<typeof operationInputs[K]["parse"]> } }[Op];

async function dispatch(input: Input, sub: string) {
  const { op, args } = input;
  if (!("groupId" in args)) throw new Failure("NOT_IMPLEMENTED");
  const member = active(await get("Membership", args.groupId, sub));
  const group = authorize(op, await get("Group", args.groupId), member.userId);
  check(group.id === args.groupId, "GROUP_NOT_FOUND");
  throw new Failure("NOT_IMPLEMENTED");
}

export function router(fields: readonly Op[]) {
  return async (event: Event) => {
    try {
      const sub = event.identity?.sub;
      check(typeof sub === "string" && sub.trim(), "NOT_SIGNED_IN");
      const op = event.info?.fieldName as Op;
      check(fields.includes(op));
      const parsed = operationInputs[op].safeParse(event.arguments ?? {});
      check(parsed.success);
      const input = { op, args: parsed.data } as Input;
      for (let attempt = 0; ; attempt++) {
        try {
          const data = await dispatch(input, sub);
          return { code: null, message: null, data };
        } catch (e) {
          if (!conflict(e)) throw e;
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
