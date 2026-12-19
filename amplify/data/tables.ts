import { RemovalPolicy } from "aws-cdk-lib";
import { AttributeType, BillingMode, Table } from "aws-cdk-lib/aws-dynamodb";
import type { Construct } from "constructs";
import type { z } from "zod";
import type { addressSchema, groupCreationSchema, wishSchema } from "../../shared/schemas";

// DynamoDB enforces the keys. These contracts describe the other attributes for future handlers.
export type Group = z.infer<typeof groupCreationSchema> & {
  id: string;
  organiserId: string;
  status: "OPEN" | "DRAWN" | "REVEALED";
  budgetInr?: number;
  inviteCode: string;
  version: number;
  drawId?: string; drawRequestId?: string;
};
type MemberKey = { groupId: string; userId: string };
export type Membership = MemberKey & {
  displayName: string;
  status: "ACTIVE" | "LEFT";
  giftReceived: boolean;
};
export type Wish = MemberKey & z.infer<ReturnType<typeof wishSchema>> & {
  "userId#rank": string; id: string;
  productId?: string;
  lockedBySanta: boolean;
};
export type DeliveryAddress = MemberKey & z.infer<typeof addressSchema> & { expiresAt: number };
export type BudgetVote = MemberKey & { amountInr: number };
type Pair = { groupId: string; giverId: string; receiverId: string };
export type Exclusion = Pair & { "giverId#receiverId": string; bothWays: boolean };
export type Assignment = Pair & {
  drawId: string;
  giftStatus: "ASSIGNED" | "BOUGHT" | "SENT";
  chosenWishId?: string; notice?: string;
};
// TODO (Should-have): implement anonymous messages after the core exchange works.
export type Question = Pair & {
  id: string;
  direction: "TO_GIFTEE" | "TO_SANTA";
  text: string;
  answer?: string;
};

export function createTables(scope: Construct) {
  const key = (name: string) => ({ name, type: AttributeType.STRING });
  // Only a positively identified personal sandbox should delete data on stack teardown.
  const sandbox = scope.node.tryGetContext("amplify-backend-type") === "sandbox";
  const defaults = {
    billingMode: BillingMode.PAY_PER_REQUEST,
    removalPolicy: sandbox ? RemovalPolicy.DESTROY : RemovalPolicy.RETAIN,
  };
  const groupTable = (name: string, sortKey: string, timeToLiveAttribute?: string) =>
    new Table(scope, name, {
      ...defaults,
      partitionKey: key("groupId"),
      sortKey: key(sortKey),
      timeToLiveAttribute,
    });

  const membership = groupTable("Membership", "userId");
  membership.addGlobalSecondaryIndex({ indexName: "byUser", partitionKey: key("userId") });

  return {
    Group: new Table(scope, "Group", { ...defaults, partitionKey: key("id") }),
    Membership: membership,
    Wish: groupTable("Wish", "userId#rank"),
    Exclusion: groupTable("Exclusion", "giverId#receiverId"),
    Assignment: groupTable("Assignment", "giverId"),
    BudgetVote: groupTable("BudgetVote", "userId"),
    DeliveryAddress: groupTable("DeliveryAddress", "userId", "expiresAt"),
    Question: groupTable("Question", "id"),
  };
}
