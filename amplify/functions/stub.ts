import { DynamoDBClient, GetItemCommand } from "@aws-sdk/client-dynamodb";
import { operationInputs } from "../../shared/schemas";

const db = new DynamoDBClient({});
const forbidden = { code: "FORBIDDEN", message: "Access denied." } as const;
const notImplemented = { code: "NOT_IMPLEMENTED", message: "This operation is awaiting implementation." } as const;

async function activeMember(groupId: string, sub: string) {
  const { Item } = await db.send(new GetItemCommand({
    TableName: process.env.MEMBERSHIP_TABLE,
    Key: { groupId: { S: groupId }, userId: { S: sub } },
    ProjectionExpression: "#status",
    ExpressionAttributeNames: { "#status": "status" },
    ConsistentRead: true,
  }));
  return Item?.status?.S === "ACTIVE";
}

async function isOrganiser(groupId: string, sub: string) {
  const { Item } = await db.send(new GetItemCommand({
    TableName: process.env.GROUP_TABLE,
    Key: { id: { S: groupId } },
    ProjectionExpression: "organiserId",
    ConsistentRead: true,
  }));
  return Item?.organiserId?.S === sub;
}

export async function authorizeStub(operation: keyof typeof operationInputs, identity: unknown, input: unknown) {
  if (!identity || typeof identity !== "object" || !("sub" in identity)) return forbidden;
  const sub = identity.sub;
  if (typeof sub !== "string" || !sub.trim()) return forbidden;

  const parsed = operationInputs[operation].safeParse(input);
  if (!parsed.success) {
    // Validation errors must never echo an address or a vote.
    return { code: "INVALID_INPUT" as const, message: "Check the supplied fields." };
  }

  // Creating, joining and listing one's own groups have no existing group to authorize.
  if (operation === "createGroup" || operation === "joinGroup" || operation === "listMyGroups") {
    return notImplemented;
  }
  if (!("groupId" in parsed.data)) return forbidden;
  const { groupId } = parsed.data;
  if (!await activeMember(groupId, sub)) return forbidden;

  const organiserOnly = ["addExclusion", "removeExclusion", "listExclusions", "runDraw", "removeMember"];
  if (organiserOnly.includes(operation) && !await isOrganiser(groupId, sub)) return forbidden;
  return notImplemented;
}
