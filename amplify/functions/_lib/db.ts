import { DynamoDBClient, GetItemCommand, QueryCommand, TransactWriteItemsCommand,
  type AttributeValue, type TransactWriteItem } from "@aws-sdk/client-dynamodb";
import type { Group, Membership, BudgetVote, Wish, Assignment, Exclusion, DeliveryAddress, Question } from "../../data/tables.ts";

export type Tables = { Group: Group; Membership: Membership; BudgetVote: BudgetVote;
  Wish: Wish; Assignment: Assignment; Exclusion: Exclusion; DeliveryAddress: DeliveryAddress; Question: Question };
type Table = keyof Tables;
const db = new DynamoDBClient({});
const name = (table: Table) => process.env[table.toUpperCase() + "_TABLE"]!;
const sort = { Membership: "userId", BudgetVote: "userId", Wish: "userId#rank", Assignment: "giverId",
  Exclusion: "giverId#receiverId", DeliveryAddress: "userId", Question: "id" };

function key(table: Table, groupId: string, id?: string) {
  return table === "Group" ? encode({ id: groupId }) : encode({ groupId, [sort[table]]: id });
}

// All stored attributes are scalars. Never log items or transaction reasons.
function encode(row: object): Record<string, AttributeValue> {
  const result: Record<string, AttributeValue> = {};
  for (const [k, value] of Object.entries(row)) {
    if (value == null) continue;
    if (typeof value === "string") result[k] = { S: value };
    else if (typeof value === "number") result[k] = { N: String(value) };
    else if (typeof value === "boolean") result[k] = { BOOL: value };
    else throw new Error("Unsupported attribute");
  }
  return result;
}

function decode<T>(item: Record<string, AttributeValue>): T {
  return Object.fromEntries(Object.entries(item).map(([k,v]) =>
    [k, v.S ?? v.BOOL ?? Number(v.N)])) as T;
}

export async function get<T extends Table>(table: T, gid: string, id?: string) {
  const r = await db.send(new GetItemCommand({ TableName: name(table), Key: key(table, gid, id), ConsistentRead: true }));
  return r.Item ? decode<Tables[T]>(r.Item) : undefined;
}

export async function rows<T extends Exclude<Table, "Group">>(table: T, value: string, byUser = false) {
  const result: Tables[T][] = [];
  let cursor: Record<string, AttributeValue> | undefined;
  do {
    const page = await db.send(new QueryCommand({
      TableName: name(table), IndexName: byUser ? "byUser" : undefined, ConsistentRead: !byUser,
      KeyConditionExpression: (byUser ? "userId" : "groupId") + " = :v",
      ExpressionAttributeValues: { ":v": { S: value } }, ExclusiveStartKey: cursor,
    }));
    result.push(...(page.Items ?? []).map(i => decode<Tables[T]>(i)));
    cursor = page.LastEvaluatedKey;
  } while (cursor);
  return result;
}

function guard(condition?: string) {
  return { ConditionExpression: condition, ExpressionAttributeValues:
    condition?.includes(":free") ? encode({":free":false}) : undefined };
}

export type Write = TransactWriteItem;
export function put<T extends Table>(table: T, item: Tables[T], condition?: string): Write {
  return { Put: { TableName: name(table), Item: encode(item), ...guard(condition) } };
}

export function del(table: Exclude<Table, "Group">, gid: string, id: string, condition?: string): Write {
  return { Delete: { ...guard(condition), TableName: name(table), Key: key(table, gid, id) } };
}

// The group is the serialization point. All writers must use the same version check.
export async function commit(group: Group, writes: Write[], patch: Partial<Group> = {}, beforeLock = false) {
  const attrs = Object.entries(patch);
  const names: Record<string,string> = { "#v": "version", "#s": "status" };
  const values: Record<string,unknown> = { ":v": group.version, ":s": group.status, ":one": 1 };
  const updates = ["#v = #v + :one"];
  attrs.forEach(([k,v],i) => {
    names["#k"+i] = k;
    values[":a"+i] = v;
    updates.push("#k"+i+" = :a"+i);
  });
  if (beforeLock) values[":now"] = new Date().toISOString();
  await transact([{ Update: {
    TableName: name("Group"), Key: key("Group",group.id),
    UpdateExpression: "SET " + updates.join(", "),
    ConditionExpression: "#v = :v AND #s = :s" + (beforeLock ? " AND lockAt > :now" : ""),
    ExpressionAttributeNames: names, ExpressionAttributeValues: encode(values),
  }}, ...writes]);
}

export async function transact(writes: Write[]) {
  await db.send(new TransactWriteItemsCommand({ TransactItems: writes }));
}

export function conflict(e: unknown) {
  if (!(e instanceof Error)) return false;
  if (e.name === "TransactionConflictException" || e.name === "ConditionalCheckFailedException") return true;
  if (e.name !== "TransactionCanceledException") return false;
  const reasons = (e as { CancellationReasons?: { Code?: string }[] }).CancellationReasons;
  return reasons?.some(r => ["ConditionalCheckFailed","TransactionConflict"].includes(r.Code ?? "")) ??
    /ConditionalCheckFailed|TransactionConflict/.test(e.message);
}

// A reserved Group key avoids a scan or eventually consistent invite index.
export function reserve(code: string, groupId: string): Write {
  return { Put: { TableName: name("Group"), Item: encode({ id: "invite#" + code, groupId }),
    ConditionExpression: "attribute_not_exists(id)" } };
}

export async function resolveInvite(code: string) {
  const r = await db.send(new GetItemCommand({ TableName: name("Group"), Key: key("Group", "invite#" + code), ConsistentRead: true }));
  return r.Item?.groupId?.S;
}
