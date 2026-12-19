import assert from "node:assert/strict";
import { test } from "node:test";
import { DynamoDBClient, GetItemCommand } from "@aws-sdk/client-dynamodb";
import { handler } from "../amplify/functions/exchange/handler.ts";

// Backend sandbox, 2026-12-20 01:58:04 IST. Captured at the Lambda boundary
// using a nonexistent group. IDs were replaced and sensitive fields emptied
// before logging. Keep the AppSync envelope intact, including the absence of info.
const getGroupEvent = {
  typeName: "Query",
  fieldName: "getGroup",
  arguments: { groupId: "fixture-group" },
  identity: {
    claims: {},
    defaultAuthStrategy: "redacted",
    groups: null,
    issuer: "fixture-issuer",
    sourceIp: [],
    sub: "fixture-caller",
    username: "fixture-caller",
  },
  source: null,
  request: { headers: {}, domainName: null },
  prev: { result: {} },
};

test("captured AppSync getGroup event routes by top-level fieldName and checks membership", async t => {
  const reads: unknown[] = [];
  t.mock.method(DynamoDBClient.prototype, "send", async (command: GetItemCommand) => {
    reads.push(command.input.Key);
    return {}; // No membership, as in the sandbox probe.
  });

  const result = await handler(getGroupEvent);
  assert.ok(result && "code" in result);
  assert.equal(result.code, "NOT_MEMBER");
  assert.deepEqual(reads, [{
    groupId: { S: "fixture-group" },
    userId: { S: "fixture-caller" },
  }]);

  // A client-supplied argument cannot replace missing resolver metadata.
  const forged = await handler({
    ...getGroupEvent,
    fieldName: undefined,
    arguments: { ...getGroupEvent.arguments, fieldName: "getGroup" },
  });
  assert.ok(forged && "code" in forged);
  assert.equal(forged.code, "VALIDATION");
  assert.equal(reads.length, 1);
});
