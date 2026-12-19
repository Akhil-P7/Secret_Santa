// Payload types from docs/api.md ("Payloads and form fields"). Keep in step with that file.

export type GroupStatus = "OPEN" | "DRAWN" | "REVEALED";
export type ExchangeMode = "SHIP" | "IN_PERSON";
export type GiftStatus = "ASSIGNED" | "BOUGHT" | "SENT";
export type MemberStatus = "ACTIVE" | "LEFT";

export type GroupForm = {
  name: string;
  budgetMinInr: number;
  budgetMaxInr: number;
  /** ISO UTC timestamp */
  lockAt: string;
  /** ISO UTC timestamp */
  revealAt: string;
  exchangeMode: ExchangeMode;
};

export type Group = GroupForm & {
  id: string;
  organiserId: string;
  inviteCode: string;
  status: GroupStatus;
  /** null until the draw fixes it */
  budgetInr: number | null;
  isOrganiser: boolean;
  giftReceived: boolean;
  /** Organiser only: ACTIVE members. */
  memberCount?: number;
  /** Organiser only: current assignments marked SENT (0 before the draw). */
  sentCount?: number;
};

/** Joins close at lockAt even while status is still OPEN. */
export type InvitePreview = { name: string; organiserDisplayName: string; status: GroupStatus; lockAt: string };

export type Member = {
  displayName: string;
  status: MemberStatus;
  /** Only organisers receive this (for rules and removals). */
  userId?: string;
  /** True only for the signed-in member. */
  isMe: boolean;
};

export type WishForm = {
  rank: number;
  title: string;
  priceInr: number;
  url?: string | null;
  notes?: string | null;
};

export type Wish = WishForm & { id: string; lockedBySanta: boolean };

export type Address = {
  recipientName: string;
  line1: string;
  line2?: string | null;
  landmark?: string | null;
  city: string;
  state: string;
  pinCode: string;
};

export type BudgetSummary = { voteCount: number; myVote: number | null } | { budgetInr: number };

export type Rule = { giverId: string; receiverId: string; bothWays: boolean };

export type Giftee = {
  displayName: string;
  wishes: Wish[];
  address: Address | null;
  giftStatus: GiftStatus;
  budgetInr: number;
  notice: string | null;
};

export type DrawResult = { drawId: string; budgetInr: number };
export type Ack = { ok: true };
export type SantaReveal = { displayName: string };
export type QuestionDirection = "TO_GIFTEE" | "TO_SANTA";
export type Question = { id: string; direction: QuestionDirection; text: string; answer: string | null };
export type DrawImpossibleData = { blockedGivers: string[]; reachableReceivers: string[] };

/** Every operation the UI calls, with its arguments and success payload. */
export type Operations = {
  createGroup: (a: { group: GroupForm }) => Promise<Group>;
  getGroup: (a: { groupId: string }) => Promise<Group>;
  getGroupByInvite: (a: { code: string }) => Promise<InvitePreview>;
  listMyGroups: (a?: Record<string, never>) => Promise<Group[]>;
  listGroupMembers: (a: { groupId: string }) => Promise<Member[]>;
  updateDisplayName: (a: { groupId: string; displayName: string }) => Promise<Member>;
  joinGroup: (a: { inviteCode: string }) => Promise<Group>;
  createWish: (a: { groupId: string; wish: WishForm }) => Promise<Wish>;
  updateWish: (a: { groupId: string; wish: WishForm }) => Promise<Wish>;
  deleteWish: (a: { groupId: string; rank: number }) => Promise<Ack>;
  listMyWishes: (a: { groupId: string }) => Promise<Wish[]>;
  saveAddress: (a: { groupId: string; address: Address }) => Promise<Address>;
  getMyAddress: (a: { groupId: string }) => Promise<Address | null>;
  castBudgetVote: (a: { groupId: string; amount: number }) => Promise<{ amount: number }>;
  getBudgetSummary: (a: { groupId: string }) => Promise<BudgetSummary>;
  addExclusion: (a: { groupId: string; giverId: string; receiverId: string; bothWays: boolean }) => Promise<Rule>;
  removeExclusion: (a: { groupId: string; giverId: string; receiverId: string }) => Promise<Ack>;
  listExclusions: (a: { groupId: string }) => Promise<Rule[]>;
  leaveGroup: (a: { groupId: string }) => Promise<Ack>;
  runDraw: (a: { groupId: string; requestId: string }) => Promise<DrawResult>;
  myGiftee: (a: { groupId: string }) => Promise<Giftee>;
  removeMember: (a: { groupId: string; userId: string }) => Promise<Ack>;
  updateGiftStatus: (a: { groupId: string; status: "BOUGHT" | "SENT"; chosenWishId?: string | null }) => Promise<{ giftStatus: GiftStatus }>;
  markGiftReceived: (a: { groupId: string }) => Promise<Ack>;
  revealSanta: (a: { groupId: string }) => Promise<SantaReveal>;
  listQuestions: (a: { groupId: string }) => Promise<Question[]>;
  askQuestion: (a: { groupId: string; direction: QuestionDirection; text: string }) => Promise<Question>;
  answerQuestion: (a: { groupId: string; id: string; answer: string }) => Promise<Question>;
};

export type OperationName = keyof Operations;

export const QUERY_OPS = new Set<OperationName>([
  "getGroup",
  "getGroupByInvite",
  "listMyGroups",
  "listGroupMembers",
  "listMyWishes",
  "getMyAddress",
  "getBudgetSummary",
  "listExclusions",
  "myGiftee",
  "revealSanta",
  "listQuestions",
]);
