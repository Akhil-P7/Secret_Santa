// In-browser mock of every operation in docs/api.md. Stateful (localStorage), so flows work end to end.
// Invite codes: dIwAli2024, WingB-2026, ChaiBreak5, GangOf2019 (member), PuneFlat26 (joinable), Badminton1 (locked).
// Dev helpers in the page URL: ?mockError=CODE (optionally &mockOp=operationName), ?mockDelay=ms, ?mockReset=1.

import { ApiError } from "./errors";
import type {
  Address,
  BudgetSummary,
  Giftee,
  GiftStatus,
  Group,
  GroupForm,
  Member,
  OperationName,
  Operations,
  Rule,
  Wish,
  WishForm,
} from "./types";

const ME = "u-priya";
const STORE_KEY = "santa-mock-v1";

type MockMember = { userId: string; displayName: string; status: "ACTIVE" | "LEFT" };
type MockGroup = Omit<Group, "isOrganiser"> & {
  members: MockMember[];
  wishes: Record<string, Wish[]>;
  votes: Record<string, number>;
  addresses: Record<string, Address>;
  rules: Rule[];
  /** Assignment for "me" only: the rest of the loop is never needed by the UI. */
  myGiftee?: { userId: string; giftStatus: GiftStatus; notice: string | null; chosenWishId?: string | null };
  mySanta?: string;
};
type Store = { version: 1; groups: MockGroup[] };

const PEOPLE: Record<string, string> = {
  [ME]: "Priya Sharma",
  "u-rohan": "Rohan Mehta",
  "u-meera": "Meera Iyer",
  "u-aman": "Aman Verma",
  "u-ananya": "Ananya Rao",
  "u-kabir": "Kabir Singh",
  "u-ishita": "Ishita Banerjee",
  "u-dev": "Dev Malhotra",
  "u-chetan": "Chetan Kulkarni",
  "u-esha": "Esha Nair",
  "u-farhan": "Farhan Qureshi",
  "u-gauri": "Gauri Deshpande",
};

const ADDRESSES: Record<string, Address> = {
  "u-ananya": {
    recipientName: "Ananya Rao",
    line1: "Flat 302, Lotus Residency, Baner Road",
    line2: "Baner",
    landmark: "Near Balewadi High Street",
    city: "Pune",
    state: "Maharashtra",
    pinCode: "411045",
  },
  "u-meera": {
    recipientName: "Meera Iyer",
    line1: "14, 2nd Cross, Indiranagar 1st Stage",
    line2: null,
    landmark: "Opposite the CMH Road metro pillar 112",
    city: "Bengaluru",
    state: "Karnataka",
    pinCode: "560038",
  },
  "u-rohan": {
    recipientName: "Rohan Mehta",
    line1: "B-22, Rajpur Road",
    line2: "Near Clock Tower",
    landmark: null,
    city: "Dehradun",
    state: "Uttarakhand",
    pinCode: "248001",
  },
};

const day = 86_400_000;
const hour = 3_600_000;

function wish(owner: string, groupId: string, rank: number, title: string, priceInr: number, url: string | null, notes: string | null, lockedBySanta = false): Wish {
  return { id: `${groupId}:${owner}#${rank}`, rank, title, priceInr, url, notes, lockedBySanta };
}

function members(ids: string[]): MockMember[] {
  return ids.map(userId => ({ userId, displayName: PEOPLE[userId] ?? "Friend", status: "ACTIVE" as const }));
}

function seed(): Store {
  const now = Date.now();
  const iso = (t: number) => new Date(t).toISOString();
  // Reveal on 25 Dec 2026, 6pm IST, unless that is already too close.
  const xmas = Date.parse("2026-12-25T12:30:00Z");
  return {
    version: 1,
    groups: [
      {
        id: "g-diwali",
        name: "Diwali Batch '24 Santa",
        organiserId: ME,
        inviteCode: "dIwAli2024",
        status: "OPEN",
        budgetMinInr: 300,
        budgetMaxInr: 1000,
        budgetInr: null,
        lockAt: iso(now + 2 * day),
        revealAt: iso(Math.max(xmas, now + 5 * day)),
        exchangeMode: "SHIP",
        giftReceived: false,
        members: members([ME, "u-rohan", "u-meera", "u-aman", "u-ananya", "u-kabir", "u-ishita", "u-dev"]),
        wishes: {
          [ME]: [wish(ME, "g-diwali", 1, "Wireless earbuds", 899, "https://www.amazon.in/dp/B0C1234567", "Black or white, either is fine")],
        },
        votes: { "u-rohan": 500, "u-meera": 700, "u-aman": 400 },
        addresses: {},
        rules: [{ giverId: "u-rohan", receiverId: "u-meera", bothWays: true }],
      },
      {
        id: "g-hostel",
        name: "Hostel Wing B Santa",
        organiserId: "u-kabir",
        inviteCode: "WingB-2026",
        status: "OPEN",
        budgetMinInr: 200,
        budgetMaxInr: 500,
        budgetInr: null,
        lockAt: iso(now + 7 * hour),
        revealAt: iso(now + 4 * day),
        exchangeMode: "IN_PERSON",
        giftReceived: false,
        members: members(["u-kabir", ME, "u-farhan", "u-gauri", "u-chetan", "u-dev"]),
        wishes: {},
        votes: {},
        addresses: {},
        rules: [],
      },
      {
        id: "g-office",
        name: "Team Chai Break",
        organiserId: "u-esha",
        inviteCode: "ChaiBreak5",
        status: "DRAWN",
        budgetMinInr: 400,
        budgetMaxInr: 800,
        budgetInr: 500,
        lockAt: iso(now - 1 * day),
        revealAt: iso(Math.max(xmas, now + 3 * day)),
        exchangeMode: "SHIP",
        giftReceived: false,
        members: members(["u-esha", ME, "u-ananya", "u-chetan", "u-aman", "u-ishita"]),
        wishes: {
          [ME]: [
            wish(ME, "g-office", 1, "A Ruskin Bond paperback", 350, "https://www.flipkart.com/item/rb-123", "Any I might not have read!", true),
            wish(ME, "g-office", 2, "Desk plant in a ceramic pot", 449, null, "Something hard to kill"),
          ],
          "u-ananya": [
            wish("u-ananya", "g-office", 1, "Studio Ghibli art book", 480, "https://www.amazon.in/dp/B0GHIBLI01", "Spirited Away or Totoro"),
            wish("u-ananya", "g-office", 2, "Scented candle set", 399, "https://www.myntra.com/candles/123", "Vanilla or sandalwood, not lavender"),
            wish("u-ananya", "g-office", 3, "Fuzzy winter socks", 250, null, "Size M, any colour except grey"),
          ],
        },
        votes: {},
        addresses: { "u-ananya": ADDRESSES["u-ananya"] },
        rules: [],
        myGiftee: {
          userId: "u-ananya",
          giftStatus: "ASSIGNED",
          notice: "Someone left the group, so you have a new giftee. Nobody else was told.",
        },
      },
      {
        id: "g-college",
        name: "College Gang Reunion",
        organiserId: "u-dev",
        inviteCode: "GangOf2019",
        status: "REVEALED",
        budgetMinInr: 500,
        budgetMaxInr: 1000,
        budgetInr: 700,
        lockAt: iso(now - 8 * day),
        revealAt: iso(now - 1 * day),
        exchangeMode: "SHIP",
        giftReceived: false,
        members: members(["u-dev", ME, "u-meera", "u-rohan", "u-esha"]),
        wishes: {
          "u-meera": [wish("u-meera", "g-college", 1, "Handmade journal", 650, "https://www.amazon.in/dp/B0JOURNAL1", "Plain pages please")],
        },
        votes: {},
        addresses: { "u-meera": ADDRESSES["u-meera"] },
        rules: [],
        myGiftee: { userId: "u-meera", giftStatus: "SENT", notice: null, chosenWishId: "g-college:u-meera#1" },
        mySanta: "Dev Malhotra",
      },
      {
        id: "g-pune",
        name: "Pune Flatmates Santa",
        organiserId: "u-rohan",
        inviteCode: "PuneFlat26",
        status: "OPEN",
        budgetMinInr: 250,
        budgetMaxInr: 750,
        budgetInr: null,
        lockAt: iso(now + 3 * day),
        revealAt: iso(Math.max(xmas, now + 6 * day)),
        exchangeMode: "SHIP",
        giftReceived: false,
        members: members(["u-rohan", "u-ishita", "u-farhan"]),
        wishes: {},
        votes: {},
        addresses: { "u-rohan": ADDRESSES["u-rohan"] },
        rules: [],
      },
      {
        id: "g-late",
        name: "Badminton Club Santa",
        organiserId: "u-gauri",
        inviteCode: "Badminton1",
        status: "DRAWN",
        budgetMinInr: 300,
        budgetMaxInr: 600,
        budgetInr: 400,
        lockAt: iso(now - 2 * hour),
        revealAt: iso(now + 5 * day),
        exchangeMode: "IN_PERSON",
        giftReceived: false,
        members: members(["u-gauri", "u-chetan", "u-esha"]),
        wishes: {},
        votes: {},
        addresses: {},
        rules: [],
      },
    ],
  };
}

let memory: Store | null = null;

function load(): Store {
  if (memory) return memory;
  if (typeof window !== "undefined") {
    try {
      if (new URLSearchParams(window.location.search).has("mockReset")) localStorage.removeItem(STORE_KEY);
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Store;
        if (parsed.version === 1) return (memory = parsed);
      }
    } catch {
      // Fall back to a fresh seed.
    }
  }
  return (memory = seed());
}

function save() {
  if (typeof window === "undefined" || !memory) return;
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(memory));
  } catch {
    // Storage full or blocked: the in-memory copy still works for this visit.
  }
}

function params() {
  return typeof window === "undefined" ? new URLSearchParams() : new URLSearchParams(window.location.search);
}

function sampleErrorData(code: string) {
  if (code === "DRAW_IMPOSSIBLE") return { blockedGivers: ["Chetan Kulkarni", "Dev Malhotra", "Esha Nair"], reachableReceivers: ["Aman Verma", "Ishita Banerjee"] };
  return null;
}

async function gate(op: OperationName) {
  const p = params();
  const delay = Number(p.get("mockDelay") ?? 320);
  await new Promise(r => setTimeout(r, Number.isFinite(delay) ? delay : 320));
  const forced = p.get("mockError");
  const onlyOp = p.get("mockOp");
  if (forced && (!onlyOp || onlyOp === op)) throw new ApiError(forced, `Mock ${forced}`, sampleErrorData(forced));
}

function fail(code: string, message = code, data?: unknown): never {
  throw new ApiError(code, message, data);
}

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

function findGroup(groupId: string) {
  const g = load().groups.find(x => x.id === groupId);
  if (!g) fail("GROUP_NOT_FOUND");
  return g;
}

function memberGroup(groupId: string) {
  const g = findGroup(groupId);
  if (!g.members.some(m => m.userId === ME && m.status === "ACTIVE")) fail("NOT_MEMBER");
  return g;
}

function organiserGroup(groupId: string) {
  const g = memberGroup(groupId);
  if (g.organiserId !== ME) fail("NOT_ORGANISER");
  return g;
}

function publicGroup(g: MockGroup, withCounts = false): Group {
  const { members: _m, wishes: _w, votes: _v, addresses: _a, rules: _r, myGiftee: _g, mySanta: _s, ...rest } = g;
  void [_m, _w, _v, _a, _r, _g, _s];
  const organiser = g.organiserId === ME;
  // Like the API: counts only on getGroup, only for the organiser.
  const counts =
    withCounts && organiser
      ? { memberCount: g.members.filter(m => m.status === "ACTIVE").length, sentCount: g.status === "OPEN" ? 0 : g.myGiftee?.giftStatus === "SENT" ? 2 : 1 }
      : {};
  return clone({ ...rest, isOrganiser: organiser, ...counts });
}

function wishLimit(g: MockGroup) {
  return g.status === "OPEN" ? g.budgetMaxInr : (g.budgetInr ?? g.budgetMaxInr);
}

function validateWish(g: MockGroup, w: WishForm) {
  if (!Number.isInteger(w.rank) || w.rank < 1 || w.rank > 3) fail("VALIDATION");
  if (!w.title.trim() || w.title.length > 100) fail("VALIDATION");
  if (!Number.isInteger(w.priceInr) || w.priceInr <= 0) fail("VALIDATION");
  if (w.url && !/^https:\/\//.test(w.url)) fail("VALIDATION");
  if (w.priceInr > wishLimit(g)) fail("OVER_BUDGET");
  if (g.status === "REVEALED") fail("GROUP_LOCKED");
}

function median(values: number[]) {
  const s = [...values].sort((a, b) => a - b);
  if (s.length === 0) return null;
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : Math.round((s[mid - 1] + s[mid]) / 2);
}

function randomId(prefix: string) {
  const rand = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID().slice(0, 8) : Math.random().toString(36).slice(2, 10);
  return `${prefix}${rand}`;
}

/** Same shape as the backend's codes: 10 case-sensitive characters from [A-Za-z0-9_-]. */
function inviteCode() {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-";
  return Array.from({ length: 10 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
}

function placeholderWishes(owner: string, g: MockGroup): Wish[] {
  const budget = g.budgetInr ?? g.budgetMaxInr;
  return [
    wish(owner, g.id, 1, "Cosy reading lamp", Math.min(budget, 549), "https://www.amazon.in/dp/B0LAMP0001", "Warm white light"),
    wish(owner, g.id, 2, "A good mystery novel", Math.min(budget, 299), null, "Agatha Christie is always a yes"),
  ];
}

export const mock: Operations = {
  async createGroup({ group }: { group: GroupForm }) {
    await gate("createGroup");
    if (!group.name.trim() || group.budgetMinInr <= 0 || group.budgetMaxInr <= group.budgetMinInr) fail("VALIDATION");
    if (Date.parse(group.lockAt) <= Date.now() || Date.parse(group.revealAt) <= Date.parse(group.lockAt)) fail("VALIDATION");
    const g: MockGroup = {
      ...group,
      name: group.name.trim(),
      id: randomId("g-"),
      organiserId: ME,
      inviteCode: inviteCode(),
      status: "OPEN",
      budgetInr: null,
      giftReceived: false,
      members: members([ME]),
      wishes: {},
      votes: {},
      addresses: {},
      rules: [],
    };
    load().groups.unshift(g);
    save();
    return publicGroup(g);
  },

  async getGroup({ groupId }) {
    await gate("getGroup");
    return publicGroup(memberGroup(groupId), true);
  },

  async getGroupByInvite({ code }) {
    await gate("getGroupByInvite");
    const g = load().groups.find(x => x.inviteCode === code.trim());
    if (!g) fail("GROUP_NOT_FOUND");
    return { name: g.name, organiserDisplayName: PEOPLE[g.organiserId] ?? "Your organiser", status: g.status, lockAt: g.lockAt };
  },

  async listMyGroups() {
    await gate("listMyGroups");
    return load()
      .groups.filter(g => g.members.some(m => m.userId === ME && m.status === "ACTIVE"))
      .map(g => publicGroup(g));
  },

  async listGroupMembers({ groupId }) {
    await gate("listGroupMembers");
    const g = memberGroup(groupId);
    const organiser = g.organiserId === ME;
    return g.members.map<Member>(m => ({
      displayName: m.displayName,
      status: m.status,
      ...(organiser ? { userId: m.userId } : {}),
      isMe: m.userId === ME,
    }));
  },

  async updateDisplayName({ groupId, displayName }) {
    await gate("updateDisplayName");
    const g = memberGroup(groupId);
    const name = displayName.trim();
    if (!name || name.length > 40) fail("VALIDATION");
    const me = g.members.find(m => m.userId === ME)!;
    me.displayName = name;
    save();
    return { displayName: me.displayName, status: me.status, isMe: true };
  },

  async joinGroup({ inviteCode: code }) {
    await gate("joinGroup");
    const g = load().groups.find(x => x.inviteCode === code.trim());
    if (!g) fail("GROUP_NOT_FOUND");
    const existing = g.members.find(m => m.userId === ME);
    if (existing?.status === "ACTIVE") return publicGroup(g);
    if (g.status !== "OPEN" || Date.parse(g.lockAt) <= Date.now()) fail("GROUP_LOCKED");
    if (g.members.filter(m => m.status === "ACTIVE").length >= 50) fail("GROUP_FULL");
    if (existing) existing.status = "ACTIVE";
    else g.members.push({ userId: ME, displayName: PEOPLE[ME], status: "ACTIVE" });
    save();
    return publicGroup(g);
  },

  async createWish({ groupId, wish: w }) {
    await gate("createWish");
    const g = memberGroup(groupId);
    validateWish(g, w);
    const mine = (g.wishes[ME] ??= []);
    if (mine.some(x => x.rank === w.rank)) fail("VALIDATION", "Slot taken");
    const created = wish(ME, g.id, w.rank, w.title.trim(), w.priceInr, w.url || null, w.notes?.trim() || null);
    mine.push(created);
    mine.sort((a, b) => a.rank - b.rank);
    save();
    return clone(created);
  },

  async updateWish({ groupId, wish: w }) {
    await gate("updateWish");
    const g = memberGroup(groupId);
    const mine = g.wishes[ME] ?? [];
    const existing = mine.find(x => x.rank === w.rank);
    if (!existing) fail("VALIDATION", "No wish in that slot");
    if (existing.lockedBySanta) fail("WISH_LOCKED");
    validateWish(g, w);
    Object.assign(existing, { title: w.title.trim(), priceInr: w.priceInr, url: w.url || null, notes: w.notes?.trim() || null });
    save();
    return clone(existing);
  },

  async deleteWish({ groupId, rank }) {
    await gate("deleteWish");
    const g = memberGroup(groupId);
    const mine = g.wishes[ME] ?? [];
    const existing = mine.find(x => x.rank === rank);
    if (!existing) fail("VALIDATION");
    if (existing.lockedBySanta) fail("WISH_LOCKED");
    g.wishes[ME] = mine.filter(x => x.rank !== rank);
    save();
    return { ok: true };
  },

  async listMyWishes({ groupId }) {
    await gate("listMyWishes");
    const g = memberGroup(groupId);
    return clone(g.wishes[ME] ?? []);
  },

  async saveAddress({ groupId, address }) {
    await gate("saveAddress");
    const g = memberGroup(groupId);
    if (g.exchangeMode !== "SHIP") fail("VALIDATION");
    if (!/^\d{6}$/.test(address.pinCode)) fail("VALIDATION");
    g.addresses[ME] = clone(address);
    save();
    return clone(address);
  },

  async getMyAddress({ groupId }) {
    await gate("getMyAddress");
    const g = memberGroup(groupId);
    return g.addresses[ME] ? clone(g.addresses[ME]) : null;
  },

  async castBudgetVote({ groupId, amount }) {
    await gate("castBudgetVote");
    const g = memberGroup(groupId);
    if (g.status !== "OPEN") fail("GROUP_LOCKED");
    if (!Number.isInteger(amount) || amount < g.budgetMinInr || amount > g.budgetMaxInr) fail("VALIDATION");
    g.votes[ME] = amount;
    save();
    return { amount };
  },

  async getBudgetSummary({ groupId }): Promise<BudgetSummary> {
    await gate("getBudgetSummary");
    const g = memberGroup(groupId);
    if (g.status === "OPEN") return { voteCount: Object.keys(g.votes).length, myVote: g.votes[ME] ?? null };
    return { budgetInr: g.budgetInr ?? g.budgetMaxInr };
  },

  async addExclusion({ groupId, giverId, receiverId, bothWays }) {
    await gate("addExclusion");
    const g = organiserGroup(groupId);
    if (g.status !== "OPEN") fail("GROUP_LOCKED");
    if (giverId === receiverId) fail("VALIDATION");
    const active = new Set(g.members.filter(m => m.status === "ACTIVE").map(m => m.userId));
    if (!active.has(giverId) || !active.has(receiverId)) fail("VALIDATION");
    if (g.rules.length >= 30) fail("VALIDATION");
    const dup = g.rules.find(
      r => (r.giverId === giverId && r.receiverId === receiverId) || (r.bothWays && r.giverId === receiverId && r.receiverId === giverId),
    );
    if (dup) return clone(dup);
    const rule = { giverId, receiverId, bothWays };
    g.rules.push(rule);
    save();
    return clone(rule);
  },

  async removeExclusion({ groupId, giverId, receiverId }) {
    await gate("removeExclusion");
    const g = organiserGroup(groupId);
    if (g.status !== "OPEN") fail("GROUP_LOCKED");
    g.rules = g.rules.filter(r => !(r.giverId === giverId && r.receiverId === receiverId));
    save();
    return { ok: true };
  },

  async listExclusions({ groupId }) {
    await gate("listExclusions");
    const g = organiserGroup(groupId);
    return clone(g.rules);
  },

  async leaveGroup({ groupId }) {
    await gate("leaveGroup");
    const g = memberGroup(groupId);
    if (g.organiserId === ME) fail("ORGANISER_CANNOT_LEAVE");
    if (g.status === "REVEALED") fail("GROUP_LOCKED");
    g.members.find(m => m.userId === ME)!.status = "LEFT";
    save();
    return { ok: true };
  },

  async runDraw({ groupId }) {
    await gate("runDraw");
    const g = organiserGroup(groupId);
    if (g.status !== "OPEN") {
      if (g.status === "DRAWN" && g.budgetInr != null) return { drawId: `draw-${g.id}`, budgetInr: g.budgetInr };
      fail("GROUP_LOCKED");
    }
    const active = g.members.filter(m => m.status === "ACTIVE");
    if (active.length < 3) fail("VALIDATION", "Draw needs at least 3 members", { code: "NOT_ENOUGH_MEMBERS", minimum: 3, activeCount: active.length });
    const votes = Object.entries(g.votes)
      .filter(([u]) => active.some(m => m.userId === u))
      .map(([, v]) => v);
    const budget = median(votes) ?? Math.round((g.budgetMinInr + g.budgetMaxInr) / 2);
    const others = active.filter(m => m.userId !== ME && !g.rules.some(r => r.giverId === ME && r.receiverId === m.userId));
    const pick = others[Math.floor(Math.random() * others.length)] ?? active.find(m => m.userId !== ME)!;
    g.status = "DRAWN";
    g.budgetInr = budget;
    g.myGiftee = { userId: pick.userId, giftStatus: "ASSIGNED", notice: null };
    if (!g.wishes[pick.userId]) g.wishes[pick.userId] = placeholderWishes(pick.userId, g);
    if (g.exchangeMode === "SHIP" && !g.addresses[pick.userId]) {
      g.addresses[pick.userId] = { ...ADDRESSES["u-rohan"], recipientName: pick.displayName };
    }
    save();
    return { drawId: `draw-${g.id}`, budgetInr: budget };
  },

  async myGiftee({ groupId }): Promise<Giftee> {
    await gate("myGiftee");
    const g = memberGroup(groupId);
    if (g.status === "OPEN" || !g.myGiftee) fail("GROUP_LOCKED");
    const a = g.myGiftee;
    const budget = g.budgetInr ?? g.budgetMaxInr;
    const result: Giftee = {
      displayName: g.members.find(m => m.userId === a.userId)?.displayName ?? PEOPLE[a.userId] ?? "Your giftee",
      wishes: clone((g.wishes[a.userId] ?? []).filter(w => w.priceInr <= budget)),
      address: g.exchangeMode === "SHIP" && g.status !== "REVEALED" ? clone(g.addresses[a.userId] ?? null) : null,
      giftStatus: a.giftStatus,
      budgetInr: budget,
      notice: a.notice,
    };
    // The notice is shown once, then cleared (like the real handler).
    if (a.notice) {
      a.notice = null;
      save();
    }
    return result;
  },

  async removeMember({ groupId, userId }) {
    await gate("removeMember");
    const g = organiserGroup(groupId);
    if (userId === g.organiserId) fail("ORGANISER_CANNOT_LEAVE");
    if (g.status === "REVEALED") fail("GROUP_LOCKED");
    const m = g.members.find(x => x.userId === userId && x.status === "ACTIVE");
    if (!m) fail("VALIDATION");
    if (g.status === "DRAWN" && g.members.filter(x => x.status === "ACTIVE").length <= 3) {
      fail("DRAW_IMPOSSIBLE", "Too few people", { blockedGivers: [m.displayName], reachableReceivers: [] });
    }
    m.status = "LEFT";
    g.rules = g.rules.filter(r => r.giverId !== userId && r.receiverId !== userId);
    save();
    return { ok: true };
  },

  async updateGiftStatus({ groupId, status, chosenWishId }) {
    await gate("updateGiftStatus");
    const g = memberGroup(groupId);
    if (g.status !== "DRAWN" || !g.myGiftee) fail("GROUP_LOCKED");
    const a = g.myGiftee;
    if (status === "SENT" && a.giftStatus === "ASSIGNED") fail("VALIDATION");
    a.giftStatus = status;
    if (status === "BOUGHT" && chosenWishId) {
      a.chosenWishId = chosenWishId;
      const w = (g.wishes[a.userId] ?? []).find(x => x.id === chosenWishId);
      if (w) w.lockedBySanta = true;
    }
    save();
    return { giftStatus: a.giftStatus };
  },

  async markGiftReceived({ groupId }) {
    await gate("markGiftReceived");
    const g = memberGroup(groupId);
    if (g.status === "OPEN") fail("GROUP_LOCKED");
    g.giftReceived = true;
    save();
    return { ok: true };
  },

  async revealSanta({ groupId }) {
    await gate("revealSanta");
    const g = memberGroup(groupId);
    if (g.status !== "REVEALED" && Date.parse(g.revealAt) > Date.now()) fail("GROUP_LOCKED");
    return { displayName: g.mySanta ?? "Kabir Singh" };
  },

  async listQuestions() {
    await gate("listQuestions");
    return [];
  },

  async askQuestion() {
    await gate("askQuestion");
    fail("NOT_IMPLEMENTED");
  },

  async answerQuestion() {
    await gate("answerQuestion");
    fail("NOT_IMPLEMENTED");
  },
};

/** Lets the dev preview reset the mock world. */
export function resetMock() {
  memory = seed();
  save();
}
