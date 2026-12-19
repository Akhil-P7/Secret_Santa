import { a, defineData, type ClientSchema } from "@aws-amplify/backend";
import { groups } from "../functions/groups/resource";
import { wishlist } from "../functions/wishlist/resource";
import { preferences } from "../functions/preferences/resource";
import { exchange } from "../functions/exchange/resource";
import { delivery } from "../functions/delivery/resource";
import { messages } from "../functions/messages/resource";

const id = () => a.id().required();
const text = () => a.string().required();
const integer = () => a.integer().required();

export const schema = a.schema({
  ExchangeMode: a.enum(["SHIP", "IN_PERSON"]),
  GiftProgress: a.enum(["BOUGHT", "SENT"]),
  QuestionDirection: a.enum(["TO_GIFTEE", "TO_SANTA"]),
  AddressForm: a.customType({
    recipientName: text(), line1: text(), line2: a.string(), landmark: a.string(),
    city: text(), state: text(), pinCode: text(),
  }),
  WishForm: a.customType({
    rank: integer(), title: text(), priceInr: integer(), url: a.string(), notes: a.string(),
  }),
  GroupForm: a.customType({
    name: text(), budgetMinInr: integer(), budgetMaxInr: integer(),
    lockAt: a.datetime().required(), revealAt: a.datetime().required(),
    exchangeMode: a.ref("ExchangeMode").required(),
  }),
  OperationResult: a.customType({
    code: a.string(), message: a.string(), data: a.json(),
  }),

  createGroup: a.mutation()
    .arguments({ group: a.ref("GroupForm").required() })
    .returns(a.ref("OperationResult"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(groups)),
  getGroup: a.query()
    .arguments({ groupId: id() })
    .returns(a.ref("OperationResult"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(exchange)),
  getGroupByInvite: a.query()
    .arguments({ code: text() })
    .returns(a.ref("OperationResult"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(groups)),
  listMyGroups: a.query()
    .returns(a.ref("OperationResult"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(groups)),
  listGroupMembers: a.query()
    .arguments({ groupId: id() })
    .returns(a.ref("OperationResult"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(groups)),
  updateDisplayName: a.mutation()
    .arguments({ groupId: id(), displayName: text() })
    .returns(a.ref("OperationResult"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(groups)),
  joinGroup: a.mutation()
    .arguments({ inviteCode: text() })
    .returns(a.ref("OperationResult"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(groups)),
  createWish: a.mutation()
    .arguments({ groupId: id(), wish: a.ref("WishForm").required() })
    .returns(a.ref("OperationResult"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(wishlist)),
  updateWish: a.mutation()
    .arguments({ groupId: id(), wish: a.ref("WishForm").required() })
    .returns(a.ref("OperationResult"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(wishlist)),
  deleteWish: a.mutation()
    .arguments({ groupId: id(), rank: integer() })
    .returns(a.ref("OperationResult"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(wishlist)),
  listMyWishes: a.query()
    .arguments({ groupId: id() })
    .returns(a.ref("OperationResult"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(wishlist)),
  saveAddress: a.mutation()
    .arguments({ groupId: id(), address: a.ref("AddressForm").required() })
    .returns(a.ref("OperationResult"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(wishlist)),
  getMyAddress: a.query()
    .arguments({ groupId: id() })
    .returns(a.ref("OperationResult"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(wishlist)),
  castBudgetVote: a.mutation()
    .arguments({ groupId: id(), amount: integer() })
    .returns(a.ref("OperationResult"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(preferences)),
  getBudgetSummary: a.query()
    .arguments({ groupId: id() })
    .returns(a.ref("OperationResult"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(preferences)),
  listExclusions: a.query()
    .arguments({ groupId: id() })
    .returns(a.ref("OperationResult"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(preferences)),
  addExclusion: a.mutation()
    .arguments({ groupId: id(), giverId: id(), receiverId: id(), bothWays: a.boolean().required() })
    .returns(a.ref("OperationResult"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(preferences)),
  removeExclusion: a.mutation()
    .arguments({ groupId: id(), giverId: id(), receiverId: id() })
    .returns(a.ref("OperationResult"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(preferences)),
  runDraw: a.mutation()
    .arguments({ groupId: id(), requestId: id() })
    .returns(a.ref("OperationResult"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(exchange)),
  leaveGroup: a.mutation()
    .arguments({ groupId: id() })
    .returns(a.ref("OperationResult"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(exchange)),
  removeMember: a.mutation()
    .arguments({ groupId: id(), userId: id() })
    .returns(a.ref("OperationResult"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(exchange)),
  myGiftee: a.query()
    .arguments({ groupId: id() })
    .returns(a.ref("OperationResult"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(delivery)),
  updateGiftStatus: a.mutation()
    .arguments({ groupId: id(), status: a.ref("GiftProgress").required(), chosenWishId: a.id() })
    .returns(a.ref("OperationResult"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(delivery)),
  markGiftReceived: a.mutation()
    .arguments({ groupId: id() })
    .returns(a.ref("OperationResult"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(delivery)),
  revealSanta: a.query()
    .arguments({ groupId: id() })
    .returns(a.ref("OperationResult"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(delivery)),
  listQuestions: a.query()
    .arguments({ groupId: id() })
    .returns(a.ref("OperationResult"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(messages)),
  listMyQuestions: a.query()
    .arguments({ groupId: id() })
    .returns(a.ref("OperationResult"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(messages)),
  askQuestion: a.mutation()
    .arguments({ groupId: id(), direction: a.ref("QuestionDirection").required(), text: text() })
    .returns(a.ref("OperationResult"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(messages)),
  answerQuestion: a.mutation()
    .arguments({ groupId: id(), id: id(), answer: text() })
    .returns(a.ref("OperationResult"))
    .authorization(allow => [allow.authenticated()])
    .handler(a.handler.function(messages)),
});

export type Schema = ClientSchema<typeof schema>;
export const data = defineData({ schema, authorizationModes: { defaultAuthorizationMode: "userPool" } });
