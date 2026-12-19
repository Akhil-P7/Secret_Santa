import type { Membership, Group } from "../../data/tables";
import type { operationInputs } from "../../../shared/schemas";

export type Op = keyof typeof operationInputs;
export type Code = "NOT_SIGNED_IN" | "NOT_MEMBER" | "NOT_ORGANISER" | "GROUP_NOT_FOUND"
  | "GROUP_LOCKED" | "GROUP_FULL" | "VALIDATION" | "OVER_BUDGET" | "WISH_LOCKED"
  | "ADDRESS_LOCKED" | "DRAW_IMPOSSIBLE" | "CONFLICT" | "ORGANISER_CANNOT_LEAVE" | "NOT_IMPLEMENTED";

export class Failure extends Error {
  readonly code: Code;
  readonly details: unknown;
  constructor(code: Code, details: unknown = null) {
    super(code.replaceAll("_", " ").toLowerCase());
    this.code = code;
    this.details = details;
  }
}
export function check(value: unknown, code: Code = "VALIDATION"): asserts value {
  if (!value) throw new Failure(code);
}

export function active(member?: Membership) {
  check(member?.status === "ACTIVE", "NOT_MEMBER");
  return member;
}

export function authorize(op: Op, group: Group | undefined, sub: string) {
  check(group, "GROUP_NOT_FOUND");
  if (["runDraw", "removeMember", "addExclusion", "removeExclusion", "listExclusions"].includes(op)) {
    check(group.organiserId === sub, "NOT_ORGANISER");
  }
  return group;
}
