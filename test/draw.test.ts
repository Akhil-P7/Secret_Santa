import { test } from "node:test";
import assert from "node:assert/strict";
import { Constraints, draw, removeParticipant, addParticipant, verify, type Rng } from "../shared/draw.ts";

// Deterministic RNG so failures are reproducible.
function seeded(seed: number): Rng {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const people = (n: number) => Array.from({ length: n }, (_, i) => `P${i + 1}`);

test("simple group: valid single loop", () => {
  const ps = people(8);
  const c = new Constraints().forbidPair("P1", "P2").forbidPair("P3", "P4");
  for (let s = 1; s <= 200; s++) {
    const r = draw(ps, c, { rng: seeded(s) });
    assert.ok(r.ok);
    assert.equal(verify(r.assignment, ps, c), null);
    assert.equal(r.method, "uniform-loop");
  }
});

test("uniform loop sampling is fair: each allowed receiver about equally likely", () => {
  const ps = people(5);
  const c = new Constraints();
  const counts = new Map<string, number>();
  const runs = 20000;
  const rng = seeded(42);
  for (let i = 0; i < runs; i++) {
    const r = draw(ps, c, { rng });
    assert.ok(r.ok);
    const got = r.assignment.get("P1")!;
    counts.set(got, (counts.get(got) ?? 0) + 1);
  }
  for (const [, n] of counts) assert.ok(Math.abs(n / runs - 0.25) < 0.02, `skewed: ${[...counts]}`);
});

test("tight constraints: rejection sampling gives up, search still finds a loop", () => {
  // 10 people, each may only give to the next two in line (+1 or +2). Very few loops exist.
  const ps = people(10);
  const c = new Constraints();
  ps.forEach((g, i) => ps.forEach((r, j) => {
    const d = (j - i + ps.length) % ps.length;
    if (d !== 1 && d !== 2) c.forbid(g, r);
  }));
  const r = draw(ps, c, { rng: seeded(7), samplingTries: 50 });
  assert.ok(r.ok);
  assert.equal(r.method, "searched-loop");
  assert.equal(verify(r.assignment, ps, c), null);
});

test("no single loop possible: falls back to a matching", () => {
  // {A,B} may only exchange with each other, {C,D,E} only among themselves.
  const ps = ["A", "B", "C", "D", "E"];
  const c = new Constraints();
  for (const x of ["A", "B"]) for (const y of ["C", "D", "E"]) c.forbidPair(x, y);
  const r = draw(ps, c, { rng: seeded(3) });
  assert.ok(r.ok);
  assert.equal(r.method, "matching");
  assert.equal(verify(r.assignment, ps, c), null);
});

test("impossible draw is explained with a Hall's-theorem group", () => {
  // Three people may only give to Asha and Bilal (2 receivers for 3 givers).
  const ps = ["Asha", "Bilal", "Chetan", "Dev", "Esha"];
  const c = new Constraints();
  for (const g of ["Chetan", "Dev", "Esha"]) for (const r of ["Chetan", "Dev", "Esha"]) c.forbid(g, r);
  const r = draw(ps, c, { rng: seeded(1) });
  assert.equal(r.ok, false);
  if (!r.ok) {
    assert.ok(r.blockedGivers.length > r.reachableReceivers.length);
    assert.match(r.reason, /only allowed to give to/);
  }
});

test("too few people is rejected", () => {
  assert.equal(draw(["A", "B"], new Constraints()).ok, false);
});

test("dropout: usually exactly one giver changes, nobody else is touched", () => {
  const ps = people(12);
  const c = new Constraints().forbidPair("P1", "P2");
  for (let s = 1; s <= 100; s++) {
    const d = draw(ps, c, { rng: seeded(s) });
    assert.ok(d.ok);
    const out = removeParticipant(d.assignment, "P5", c, { rng: seeded(s) });
    assert.ok(out.ok);
    const rest = ps.filter((p) => p !== "P5");
    assert.equal(verify(out.assignment, rest, c), null);
    for (const g of rest) {
      if (!out.changedGivers.includes(g)) assert.equal(out.assignment.get(g), d.assignment.get(g));
    }
    assert.ok(out.changedGivers.length <= 2);
  }
});

test("dropout where the shortcut is forbidden: two-person swap", () => {
  // Loop A->X->B->C->D->A, and A->B is forbidden, so A cannot simply take X's receiver.
  const c = new Constraints().forbid("A", "B");
  const a = new Map([["A", "X"], ["X", "B"], ["B", "C"], ["C", "D"], ["D", "A"]]);
  const out = removeParticipant(a, "X", c, { rng: seeded(9) });
  assert.ok(out.ok);
  assert.equal(out.changedGivers.length, 2);
  assert.equal(verify(out.assignment, ["A", "B", "C", "D"], c), null);
});

test("late joiner: spliced in, only one existing person changes", () => {
  const ps = people(6);
  const c = new Constraints();
  const d = draw(ps, c, { rng: seeded(5) });
  assert.ok(d.ok);
  const out = addParticipant(d.assignment, "New", c, { rng: seeded(5) });
  assert.ok(out.ok);
  assert.equal(verify(out.assignment, [...ps, "New"], c), null);
  assert.equal(out.changedGivers.filter((g) => g !== "New").length, 1);
});

test("200-person office draw is fast", () => {
  const ps = people(200);
  const c = new Constraints();
  for (let i = 1; i < 200; i += 2) c.forbidPair(`P${i}`, `P${i + 1}`); // 100 couples
  const t = Date.now();
  const r = draw(ps, c, { rng: seeded(11) });
  assert.ok(r.ok);
  assert.equal(verify(r.assignment, ps, c), null);
  assert.ok(Date.now() - t < 1000);
});
