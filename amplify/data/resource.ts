import { a, defineData, type ClientSchema } from "@aws-amplify/backend";
import { createGroup } from "../functions/create-group/resource";
import { getGroup } from "../functions/get-group/resource";
import { listGroupMembers } from "../functions/list-group-members/resource";
import { joinGroup } from "../functions/join-group/resource";
import { castBudgetVote } from "../functions/cast-budget-vote/resource";
import { getBudgetSummary } from "../functions/get-budget-summary/resource";
import { saveAddress } from "../functions/save-address/resource";
import { runDraw } from "../functions/run-draw/resource";
import { myGiftee } from "../functions/my-giftee/resource";
import { updateGiftStatus } from "../functions/update-gift-status/resource";
import { leaveGroup } from "../functions/leave-group/resource";
import { removeMember } from "../functions/remove-member/resource";
import { revealSanta } from "../functions/reveal-santa/resource";
import { listMyWishes } from "../functions/list-my-wishes/resource";
import { listExclusions } from "../functions/list-exclusions/resource";
import { addExclusion } from "../functions/add-exclusion/resource";
import { removeExclusion } from "../functions/remove-exclusion/resource";
import { updateDisplayName } from "../functions/update-display-name/resource";
import { listMyGroups } from "../functions/list-my-groups/resource";
import { listQuestions } from "../functions/list-questions/resource";
import { askQuestion } from "../functions/ask-question/resource";
import { answerQuestion } from "../functions/answer-question/resource";

const id = () => a.id().required();
const text = () => a.string().required();
const integer = () => a.integer().required();

// No generated model operations. Each resolver enforces the caller's group role.
export const schema = a.schema({
  ExchangeMode: a.enum(["SHIP", "IN_PERSON"]),
  GiftProgress: a.enum(["BOUGHT", "SENT"]),
  QuestionDirection: a.enum(["TO_GIFTEE", "TO_SANTA"]),
  AddressForm: a.customType({
    recipientName: text(),
    line1: text(),
    line2: a.string(),
    landmark: a.string(),
    city: text(),
    state: text(),
    pinCode: text(),
  }),
  GroupForm: a.customType({
    name: text(),
    budgetMinInr: integer(),
    budgetMaxInr: integer(),
    lockAt: a.datetime().required(),
    revealAt: a.datetime().required(),
    exchangeMode: a.ref("ExchangeMode").required(),
  }),
  ErrorCode: a.enum(["FORBIDDEN", "INVALID_INPUT", "NOT_IMPLEMENTED"]),
  OperationError: a.customType({
    code: a.ref("ErrorCode").required(),
    message: text(),
  }),

  createGroup: a.mutation()
    .arguments({ group: a.ref("GroupForm").required() })
    .returns(a.ref("OperationError"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(createGroup)),
  getGroup: a.query()
    .arguments({ groupId: id() })
    .returns(a.ref("OperationError"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(getGroup)),
  listGroupMembers: a.query()
    .arguments({ groupId: id() })
    .returns(a.ref("OperationError"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(listGroupMembers)),
  joinGroup: a.mutation()
    .arguments({ inviteCode: text() })
    .returns(a.ref("OperationError"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(joinGroup)),
  castBudgetVote: a.mutation()
    .arguments({ groupId: id(), amount: integer() })
    .returns(a.ref("OperationError"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(castBudgetVote)),
  getBudgetSummary: a.query()
    .arguments({ groupId: id() })
    .returns(a.ref("OperationError"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(getBudgetSummary)),
  saveAddress: a.mutation()
    .arguments({ groupId: id(), address: a.ref("AddressForm").required() })
    .returns(a.ref("OperationError"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(saveAddress)),
  runDraw: a.mutation()
    .arguments({ groupId: id(), requestId: id() })
    .returns(a.ref("OperationError"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(runDraw)),
  myGiftee: a.query()
    .arguments({ groupId: id() })
    .returns(a.ref("OperationError"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(myGiftee)),
  updateGiftStatus: a.mutation()
    .arguments({ groupId: id(), status: a.ref("GiftProgress").required(), chosenWishId: a.id() })
    .returns(a.ref("OperationError"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(updateGiftStatus)),
  leaveGroup: a.mutation()
    .arguments({ groupId: id() })
    .returns(a.ref("OperationError"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(leaveGroup)),
  removeMember: a.mutation()
    .arguments({ groupId: id(), userId: id() })
    .returns(a.ref("OperationError"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(removeMember)),
  revealSanta: a.query()
    .arguments({ groupId: id() })
    .returns(a.ref("OperationError"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(revealSanta)),
  listMyWishes: a.query()
    .arguments({ groupId: id() })
    .returns(a.ref("OperationError"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(listMyWishes)),
  listExclusions: a.query()
    .arguments({ groupId: id() })
    .returns(a.ref("OperationError"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(listExclusions)),
  addExclusion: a.mutation()
    .arguments({ groupId: id(), giverId: id(), receiverId: id(), bothWays: a.boolean().required() })
    .returns(a.ref("OperationError"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(addExclusion)),
  removeExclusion: a.mutation()
    .arguments({ groupId: id(), giverId: id(), receiverId: id() })
    .returns(a.ref("OperationError"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(removeExclusion)),
  updateDisplayName: a.mutation()
    .arguments({ groupId: id(), displayName: text() })
    .returns(a.ref("OperationError"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(updateDisplayName)),
  listMyGroups: a.query()
    .returns(a.ref("OperationError"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(listMyGroups)),
  listQuestions: a.query()
    .arguments({ groupId: id() })
    .returns(a.ref("OperationError"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(listQuestions)),
  askQuestion: a.mutation()
    .arguments({ groupId: id(), direction: a.ref("QuestionDirection").required(), text: text() })
    .returns(a.ref("OperationError"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(askQuestion)),
  answerQuestion: a.mutation()
    .arguments({ groupId: id(), id: id(), answer: text() })
    .returns(a.ref("OperationError"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(answerQuestion)),
});

export type Schema = ClientSchema<typeof schema>;
export const data = defineData({ schema, authorizationModes: { defaultAuthorizationMode: "userPool" } });
