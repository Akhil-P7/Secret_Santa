import { z } from "zod";

const text = z.string().trim().min(1).max(256);
const optionalText = z.string().trim().max(512).nullish();
const rupees = z.number().int().positive().max(2_147_483_647);

export const addressSchema = z.strictObject({
  recipientName: text,
  line1: text,
  line2: optionalText,
  landmark: optionalText,
  city: text,
  state: text,
  pinCode: z.string().regex(/^\d{6}$/, "Enter a six-digit PIN code."),
});

export const groupCreationSchema = z.strictObject({
  name: text,
  budgetMinInr: rupees,
  budgetMaxInr: rupees,
  lockAt: z.iso.datetime({ offset: true }),
  revealAt: z.iso.datetime({ offset: true }),
  exchangeMode: z.enum(["SHIP", "IN_PERSON"]),
}).refine(group => group.budgetMaxInr > group.budgetMinInr, {
  path: ["budgetMaxInr"], message: "Maximum must exceed the minimum.",
}).refine(group => Date.parse(group.revealAt) > Date.parse(group.lockAt), {
  path: ["revealAt"], message: "Reveal must follow lock time.",
}).refine(group => Date.parse(group.lockAt) > Date.now(), {
  path: ["lockAt"], message: "Choose a future lock time.",
});

// The server supplies the group's upper limit before lock and its final budget afterwards.
export function wishSchema(budgetInr: number) {
  return z.strictObject({
    rank: z.number().int().min(1).max(3),
    title: text,
    priceInr: rupees.max(budgetInr),
    url: z.preprocess(value => value === "" ? undefined : value,
      z.string().max(2048).startsWith("https://").pipe(z.url({ protocol: /^https$/ })).nullish()),
    notes: optionalText,
  });
}

export const voteSchema = z.strictObject({ amount: rupees });

// The handler can apply the stored range once group reads are implemented.
export function budgetVoteSchema(min: number, max: number) {
  return voteSchema.extend({ amount: rupees.min(min).max(max) });
}

const groupInput = z.strictObject({ groupId: text });
const exclusionInput = groupInput.extend({ giverId: text, receiverId: text });
const distinctPair = (pair: z.infer<typeof exclusionInput>) => pair.giverId !== pair.receiverId;

export const operationInputs = {
  createGroup: z.strictObject({ group: groupCreationSchema }),
  getGroup: groupInput,
  getGroupByInvite: z.strictObject({ code: z.string().regex(/^[A-Za-z0-9_-]{10}$/) }),
  createWish: groupInput.extend({ wish: wishSchema(2_147_483_647) }),
  updateWish: groupInput.extend({ wish: wishSchema(2_147_483_647) }),
  deleteWish: groupInput.extend({ rank: z.number().int().min(1).max(3) }),
  markGiftReceived: groupInput,
  getMyAddress: groupInput,
  listMyQuestions: groupInput,
  listGroupMembers: groupInput,
  joinGroup: z.strictObject({ inviteCode: z.string().regex(/^[A-Za-z0-9_-]{10}$/) }),
  castBudgetVote: groupInput.extend(voteSchema.shape),
  getBudgetSummary: groupInput,
  saveAddress: groupInput.extend({ address: addressSchema }),
  runDraw: groupInput.extend({ requestId: text }),
  myGiftee: groupInput,
  updateGiftStatus: groupInput.extend({ status: z.enum(["BOUGHT", "SENT"]), chosenWishId: text.nullish() }),
  leaveGroup: groupInput,
  removeMember: groupInput.extend({ userId: text }),
  revealSanta: groupInput,
  listMyWishes: groupInput,
  listExclusions: groupInput,
  addExclusion: exclusionInput.extend({ bothWays: z.boolean() }).refine(distinctPair),
  removeExclusion: exclusionInput.refine(distinctPair),
  updateDisplayName: groupInput.extend({ displayName: text }),
  listMyGroups: z.strictObject({}),
  listQuestions: groupInput,
  askQuestion: groupInput.extend({ direction: z.enum(["TO_GIFTEE", "TO_SANTA"]), text }),
  answerQuestion: groupInput.extend({ id: text, answer: text }),
};
