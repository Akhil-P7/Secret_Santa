/**
 * Secret Santa draw engine — the "hard part" of Secret Santa, Sorted.
 *
 * Pure TypeScript, no dependencies, no AWS calls. It runs unchanged inside
 * an Amplify Gen 2 / Lambda function and is unit-testable on a laptop.
 *
 * Model: participants are nodes; an edge giver -> receiver is ALLOWED unless
 * it is a self-edge or listed in `forbidden`. A valid draw is a permutation
 * in which every edge is allowed.
 *
 * Strategy:
 *   1. Prefer ONE big loop (A -> B -> C -> ... -> A). It looks nicer, never has
 *      "we drew each other" pairs, and makes dropouts a one-person fix.
 *      1a. Rejection sampling: shuffle, check. Uniform over all valid loops,
 *          so the draw is provably fair. Works whenever constraints are sparse.
 *      1b. Randomised backtracking with a fewest-options-first heuristic,
 *          for tightly constrained groups. Not uniform, but finds a loop.
 *   2. Fall back to any perfect matching (Kuhn's augmenting paths). May
 *      contain several smaller loops.
 *   3. If no matching exists, explain WHY using Hall's theorem: a group of k
 *      people who, between them, are allowed to give to fewer than k people.
 */

export type Id = string;
export type Assignment = Map<Id, Id>; // giver -> receiver
export type Rng = () => number; // returns [0, 1)

export interface DrawOptions {
  rng?: Rng;
  giftStatus?: ReadonlyMap<Id, "ASSIGNED" | "BOUGHT" | "SENT">;
  samplingTries?: number;
  backtrackStepBudget?: number;
}

export type DrawResult =
  | { ok: true; assignment: Assignment; method: "uniform-loop" | "searched-loop" | "matching" }
  | { ok: false; reason: string; blockedGivers: Id[]; reachableReceivers: Id[] };

export interface RepairResult {
  ok: boolean;
  assignment: Assignment;
  /** Givers whose receiver changed. Notify ONLY these people. */
  changedGivers: Id[];
  reason?: string;
  blockedGivers?: Id[];
  reachableReceivers?: Id[];
}

const key = (g: Id, r: Id) => `${g}\u0000${r}`;

export class Constraints {
  private blocked = new Set<string>();

  /** Block giver -> receiver in one direction (e.g. "not the same person as last year"). */
  forbid(giver: Id, receiver: Id): this {
    this.blocked.add(key(giver, receiver));
    return this;
  }

  /** Block both directions (e.g. couples, siblings, the two uncles). */
  forbidPair(a: Id, b: Id): this {
    return this.forbid(a, b).forbid(b, a);
  }

  allowed(giver: Id, receiver: Id): boolean {
    return giver !== receiver && !this.blocked.has(key(giver, receiver));
  }
}

function shuffle<T>(arr: T[], rng: Rng): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function loopToAssignment(order: Id[]): Assignment {
  const m: Assignment = new Map();
  order.forEach((g, i) => m.set(g, order[(i + 1) % order.length]));
  return m;
}

function isValidLoop(order: Id[], c: Constraints): boolean {
  for (let i = 0; i < order.length; i++) {
    if (!c.allowed(order[i], order[(i + 1) % order.length])) return false;
  }
  return true;
}

/** Strategy 1b: depth-first search for a Hamiltonian cycle, with a step budget. */
function searchLoop(people: Id[], c: Constraints, rng: Rng, budget: number): Id[] | null {
  const start = people[0];
  const path: Id[] = [start];
  const used = new Set<Id>([start]);
  let steps = 0;

  const options = (from: Id) =>
    shuffle(people.filter((p) => !used.has(p) && c.allowed(from, p)), rng);

  const dfs = (): boolean => {
    if (++steps > budget) return false;
    const last = path[path.length - 1];
    if (path.length === people.length) return c.allowed(last, start);
    // Fewest-onward-options first (Warnsdorff's rule): dead ends surface early.
    const next = options(last).sort(
      (x, y) =>
        people.filter((p) => !used.has(p) && p !== x && c.allowed(x, p)).length -
        people.filter((p) => !used.has(p) && p !== y && c.allowed(y, p)).length,
    );
    for (const n of next) {
      path.push(n);
      used.add(n);
      if (dfs()) return true;
      path.pop();
      used.delete(n);
      if (steps > budget) return false;
    }
    return false;
  };

  return dfs() ? path : null;
}

/** Strategy 2 + 3: perfect matching via Kuhn's algorithm, or a Hall's-theorem explanation. */
function matchOrExplain(people: Id[], c: Constraints, rng: Rng): DrawResult {
  const receiverOf = new Map<Id, Id>();
  const giverOf = new Map<Id, Id>();
  const order = shuffle(people, rng);

  const tryAssign = (g: Id, seen: Set<Id>): boolean => {
    for (const r of shuffle(people, rng)) {
      if (!c.allowed(g, r) || seen.has(r)) continue;
      seen.add(r);
      const holder = giverOf.get(r);
      if (holder === undefined || tryAssign(holder, seen)) {
        receiverOf.set(g, r);
        giverOf.set(r, g);
        return true;
      }
    }
    return false;
  };

  for (const g of order) {
    const seen = new Set<Id>();
    if (!tryAssign(g, seen)) {
      // Givers reachable in the failed search form a Hall violator:
      // they can only give to `seen`, which is one person too few.
      const blockedGivers = [g, ...[...seen].map((r) => giverOf.get(r)!).filter(Boolean)];
      return {
        ok: false,
        reason:
          `${blockedGivers.length} people (${blockedGivers.join(", ")}) are only allowed to give to ` +
          `${seen.size} people (${[...seen].join(", ") || "nobody"}). ` +
          `Remove a rule that involves them, or invite more people.`,
        blockedGivers,
        reachableReceivers: [...seen],
      };
    }
  }
  return { ok: true, assignment: receiverOf, method: "matching" };
}

export function draw(participants: Id[], c: Constraints, opts: DrawOptions = {}): DrawResult {
  const rng = opts.rng ?? Math.random;
  const people = [...new Set(participants)];
  if (people.length < 3) {
    return {
      ok: false,
      reason: "Secret Santa needs at least 3 people, otherwise everyone can work out who has them.",
      blockedGivers: people,
      reachableReceivers: [],
    };
  }

  const tries = opts.samplingTries ?? 2000;
  for (let i = 0; i < tries; i++) {
    const order = shuffle(people, rng);
    if (isValidLoop(order, c)) return { ok: true, assignment: loopToAssignment(order), method: "uniform-loop" };
  }

  const loop = searchLoop(shuffle(people, rng), c, rng, opts.backtrackStepBudget ?? 200_000);
  if (loop) return { ok: true, assignment: loopToAssignment(loop), method: "searched-loop" };

  return matchOrExplain(people, c, rng);
}

/**
 * Someone drops out after the draw. Change as FEW assignments as possible,
 * and never reveal anything to people whose assignment did not change.
 *
 *   Before:  G -> X -> R      (G gives to X, X gives to R)
 *   Fix 1:   G -> R           (1 person changes: G, who already knew X)
 *   Fix 2:   swap with H:  G -> R_H,  H -> R   (2 people change)
 *   Fix 3:   full redraw (last resort; everyone changes)
 */
export function removeParticipant(
  current: Assignment,
  dropout: Id,
  c: Constraints,
  opts: DrawOptions = {},
): RepairResult {
  const rng = opts.rng ?? Math.random;
  const a: Assignment = new Map(current);
  const r = a.get(dropout);
  const g = [...a.entries()].find(([, rec]) => rec === dropout)?.[0];
  if (r === undefined || g === undefined) {
    return { ok: false, assignment: current, changedGivers: [], reason: `${dropout} is not in this draw.` };
  }
  a.delete(dropout);
  // Preserve random order within each class while protecting purchases.
  const partners = () => shuffle([...a.keys()].filter(x => x !== g), rng)
    .sort((x,y) => Number(opts.giftStatus?.get(x) !== "ASSIGNED") -
      Number(opts.giftStatus?.get(y) !== "ASSIGNED"));

  if (g === r) {
    // dropout and g had drawn each other: g needs someone new, and someone must give to g.
    // Splice g into another loop: H -> R_H becomes H -> g -> R_H.
    for (const h of partners()) {
      const rh = a.get(h)!;
      if (c.allowed(h, g) && c.allowed(g, rh)) {
        a.set(h, g);
        a.set(g, rh);
        return { ok: true, assignment: a, changedGivers: [g, h] };
      }
    }
  } else {
    if (c.allowed(g, r)) {
      a.set(g, r);
      return { ok: true, assignment: a, changedGivers: [g] };
    }
    for (const h of partners()) {
      const rh = a.get(h)!;
      if (rh !== g && c.allowed(g, rh) && c.allowed(h, r)) {
        a.set(g, rh);
        a.set(h, r);
        return { ok: true, assignment: a, changedGivers: [g, h] };
      }
    }
  }

  const redo = draw([...a.keys()], c, opts);
  if (!redo.ok) return { ok: false, assignment: current, changedGivers: [], reason: redo.reason, blockedGivers: redo.blockedGivers, reachableReceivers: redo.reachableReceivers };
  const changed = [...redo.assignment.keys()].filter((x) => redo.assignment.get(x) !== current.get(x));
  return { ok: true, assignment: redo.assignment, changedGivers: changed };
}

/** Someone joins after the draw: A -> B becomes A -> newcomer -> B. One existing person changes. */
export function addParticipant(
  current: Assignment,
  newcomer: Id,
  c: Constraints,
  opts: DrawOptions = {},
): RepairResult {
  const rng = opts.rng ?? Math.random;
  if (current.has(newcomer)) {
    return { ok: false, assignment: current, changedGivers: [], reason: `${newcomer} is already in.` };
  }
  for (const giver of shuffle([...current.keys()], rng)) {
    const old = current.get(giver)!;
    if (c.allowed(giver, newcomer) && c.allowed(newcomer, old)) {
      const a: Assignment = new Map(current);
      a.set(giver, newcomer);
      a.set(newcomer, old);
      return { ok: true, assignment: a, changedGivers: [giver, newcomer] };
    }
  }
  return {
    ok: false,
    assignment: current,
    changedGivers: [],
    reason: `No single swap can fit ${newcomer} in under the current rules; a full redraw is needed.`,
  };
}

/** Independent check used by tests and by the API before saving anything. */
export function verify(a: Assignment, participants: Id[], c: Constraints): string | null {
  const people = new Set(participants);
  if (a.size !== people.size) return `Expected ${people.size} givers, got ${a.size}.`;
  const received = new Set<Id>();
  for (const [g, r] of a) {
    if (!people.has(g) || !people.has(r)) return `Unknown person in ${g} -> ${r}.`;
    if (!c.allowed(g, r)) return `Forbidden pair ${g} -> ${r}.`;
    if (received.has(r)) return `${r} receives twice.`;
    received.add(r);
  }
  return null;
}
