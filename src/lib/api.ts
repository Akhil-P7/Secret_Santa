// The one place screens get data from. Each operation is mock or live, switched per operation:
// flip an entry in LIVE when docs/api.md marks that operation "live on main".
//
// Overrides (for previews and debugging):
//   NEXT_PUBLIC_API_MODE=mock  -> every operation uses the mock
//   NEXT_PUBLIC_API_MODE=live  -> every operation uses the live API

import { live } from "./live";
import { mock } from "./mock";
import type { OperationName, Operations } from "./types";

// Phases A, B and C are live on main (docs/api.md, Sat 19 Dec). Phase D (reveal, questions) is "implemented": still mock.
export const LIVE: Record<OperationName, boolean> = {
  createGroup: true,
  getGroup: true,
  getGroupByInvite: true,
  listMyGroups: true,
  listGroupMembers: true,
  updateDisplayName: true,
  joinGroup: true,
  createWish: true,
  updateWish: true,
  deleteWish: true,
  listMyWishes: true,
  saveAddress: true,
  getMyAddress: true,
  castBudgetVote: true,
  getBudgetSummary: true,
  addExclusion: true,
  removeExclusion: true,
  listExclusions: true,
  leaveGroup: true,
  runDraw: true,
  myGiftee: true,
  removeMember: true,
  updateGiftStatus: true,
  markGiftReceived: true,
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
