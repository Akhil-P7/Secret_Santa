// The one place screens get data from. Each operation is mock or live, switched per operation:
// flip an entry in LIVE when docs/api.md marks that operation "live on main".
//
// Overrides (for previews and debugging):
//   NEXT_PUBLIC_API_MODE=mock  -> every operation uses the mock
//   NEXT_PUBLIC_API_MODE=live  -> every operation uses the live API

import { live } from "./live";
import { mock } from "./mock";
import type { OperationName, Operations } from "./types";

export const LIVE: Record<OperationName, boolean> = {
  createGroup: false,
  getGroup: false,
  getGroupByInvite: false,
  listMyGroups: false,
  listGroupMembers: false,
  updateDisplayName: false,
  joinGroup: false,
  createWish: false,
  updateWish: false,
  deleteWish: false,
  listMyWishes: false,
  saveAddress: false,
  getMyAddress: false,
  castBudgetVote: false,
  getBudgetSummary: false,
  addExclusion: false,
  removeExclusion: false,
  listExclusions: false,
  leaveGroup: false,
  runDraw: false,
  myGiftee: false,
  removeMember: false,
  updateGiftStatus: false,
  markGiftReceived: false,
  revealSanta: false,
  listQuestions: false,
  askQuestion: false,
  answerQuestion: false,
};

const MODE = process.env.NEXT_PUBLIC_API_MODE;

export function isLive(op: OperationName) {
  if (MODE === "mock") return false;
  if (MODE === "live") return true;
  return LIVE[op];
}

export const api = new Proxy({} as Operations, {
  get(_target, prop: string) {
    const op = prop as OperationName;
    return isLive(op) ? live[op] : mock[op];
  },
});

export type { Operations };
