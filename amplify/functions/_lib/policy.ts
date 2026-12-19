import type { Membership, Group } from "../../data/tables.ts";
import type { operationInputs } from "../../../shared/schemas.ts";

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

export function open(group: Group, now = Date.now()) {
  check(group.status === "OPEN" && Date.parse(group.lockAt) > now, "GROUP_LOCKED");
}

export function publicGroup(g: Group, m: Membership) {
  const { id, name, organiserId, inviteCode, status, budgetInr, budgetMinInr,
    budgetMaxInr, lockAt, revealAt, exchangeMode } = g;
  return { id, name, organiserId, inviteCode, status, budgetInr: budgetInr ?? null,
    budgetMinInr, budgetMaxInr, lockAt, revealAt, exchangeMode,
    isOrganiser: m.userId === organiserId, giftReceived: m.giftReceived };
}

export function visibleMember(m: Membership, organiser: boolean) {
  return { displayName: m.displayName, status: m.status, ...(organiser ? {userId:m.userId} : {}) };
}

export function eligible(price: number, g: Group) {
  check(price <= (g.budgetInr ?? g.budgetMaxInr), "OVER_BUDGET");
}

export function expiry(revealAt: string) {
  return Math.floor(Date.parse(revealAt) / 1000) + 7 * 86400;
}

export function capacity(count: number) {
  check(count < 50, "GROUP_FULL");
}
