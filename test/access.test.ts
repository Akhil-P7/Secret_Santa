import { test } from "node:test";
import assert from "node:assert/strict";
import { active, authorize } from "../amplify/functions/_lib/policy.ts";
import type { Group, Membership } from "../amplify/data/tables.ts";

test("absent and left memberships are denied", () => {
  assert.throws(() => active(), { code: "NOT_MEMBER" });
  assert.throws(() => active({status:"LEFT"} as Membership), { code: "NOT_MEMBER" });
});

test("only the organiser controls draws, removals and rules", () => {
  const g = {organiserId:"A"} as Group;
  for (const op of ["runDraw","removeMember","addExclusion","removeExclusion","listExclusions"] as const) {
    assert.throws(() => authorize(op,g,"B"), {code:"NOT_ORGANISER"});
    assert.equal(authorize(op,g,"A"),g);
  }
});
