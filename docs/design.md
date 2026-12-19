# Secret Santa, Sorted — design doc

Dec 18, 2026 · @Asher · WeMakeDevs × AWS Winter Hacks · submission closes Sun 20 Dec, midnight IST

## Summary and decisions

We are building a Secret Santa app for friend groups spread across cities: one Santa, one giftee, one wish fulfilled per person, with a fair draw that respects “not these two” rules and survives late dropouts without revealing anyone.

**Who it is for:** college friend groups, hostel wings and small office teams (5–50 people) who want a gift exchange without one person secretly knowing every pairing.

**Decisions made**

| Decision | Choice | Why |
| --- | --- | --- |
| Sign-in | Cognito email and password. The default Cognito sender emails a verification code at sign-up. | Judges can register with their own addresses. Email OTP is a future improvement that needs SES out of sandbox. |
| Matching model | Secret Santa draw (each person gives once, receives once) | Fairness is guaranteed by the maths; no scores, no race to claim wishes |
| Anonymity | One-way: Santa knows the giftee, the giftee never learns the Santa until reveal day | This is how Secret Santa works; it also means the Santa can buy and deliver |
| Buying the gift | Santa buys on any store themselves; we store product links, never orders | Amazon has no public retail ordering API; automating checkout breaks its terms |
| Addresses | Every member of a shipping group stores a delivery address; only their Santa sees it, after the draw; deleted automatically after reveal | Our main users live in different cities |
| Phone numbers | Not collected. The Santa enters their own mobile number at checkout | Store SMS and WhatsApp updates go to the Santa, so they cannot reveal the Santa or the gift to the giftee |
| Budget and members | Both lock at a lock time set when the group is created; the draw runs automatically then | A new member can’t change the budget after people have planned around it |
| Groups | Private, invite-only; one user can be in several | Replaces the “close friends vs global pool” idea without strangers |
| Money | No payments, fees or monetisation | Out of scope for a student hackathon project |

**Non-goals:** in-app payments, Amazon order placement, a public wish pool, scores or leaderboards, price scraping.

## Users, group lifecycle and core flows

A group moves through three states — Open, Drawn, Revealed. It leaves Open at a lock time chosen when the group is created; the organiser can also draw early.

**Roles**

- **Organiser:** creates the group, sets the budget mode, adds “not these two” rules, runs the draw, removes dropouts. Is also a normal member with their own Santa. Cannot see any pairing.
- **Member:** joins by invite link, adds up to 3 wishes, votes on the budget, sees only their own giftee after the draw.

**States**

| State | What members can do | What moves it on |
| --- | --- | --- |
| Open (until lock time) | Join, add/edit wishes, add delivery address, cast a private budget vote; (organiser) add rules | Lock time passes (EventBridge Scheduler calls `runDraw`), or the organiser presses Draw early. Needs 3+ members and a valid draw |
| Drawn | See own giftee, their wishes and address; ask anonymous questions; mark gift bought/sent/received; edit wishes the Santa hasn’t marked bought. Dropouts are repaired. Late joins only if the organiser approves, at the locked budget | Reveal date passes, or organiser reveals early |
| Revealed | Everyone sees who their Santa was; thank-you notes; addresses deleted | Final state |

**Budget and lock rules**

1. At creation the organiser sets: a budget range (for example ₹300–₹1,000), a lock time (default 48 hours later) and a reveal date.
2. While the group is Open, each member casts one private vote inside the range and can change it. Nobody sees the running median, so nobody votes tactically.
3. A new member joining while Open just adds one more vote; the budget isn’t recalculated until lock time.
4. At lock time the budget becomes the median vote (the range midpoint if nobody voted), the member list freezes, and the draw runs.
5. Wishes can be added any time. Until lock they are checked against the top of the range; after lock, any wish above the final budget is hidden from the Santa until its owner edits it.
6. A wish can be edited or deleted after the draw unless the Santa has already marked it bought.

**Core flows (MVP demo path)**

1. Priya signs in with her email and password and creates “Diwali Batch ‘24 Santa”: budget range ₹300–₹1,000, lock in 48 hours, reveal on 25 Dec, exchange: ship.
2. She shares the invite link on WhatsApp. Friends in Delhi, Pune and Dehradun join, each add 1–3 wishes (pasted product links + price), their delivery address, and a private budget vote.
3. Priya adds a rule: Rohan and Meera (a couple) can’t draw each other.
4. At lock time the budget fixes at the median (₹500) and the draw runs by itself.
5. Each member opens the app and unwraps their giftee: name, wishes, address, and a shipping checklist.
6. Aman drops out. Only Aman’s Santa gets a new giftee; nobody else is notified.
7. Gifts arrive; giftees tap “received”. On 25 Dec everyone sees who their Santa was.

## Wishlists and getting the gift to the giftee

Wishes are typed in by the giftee (with a link to any store), and the Santa buys and delivers the gift themselves; the app never places orders or holds money.

**Creating a wish** (up to 3 per person per group)

| Field | Required | Notes |
| --- | --- | --- |
| Title | Yes | “Wireless earbuds”, “Anything Studio Ghibli” |
| Price (₹) | Yes | Typed by the giftee from what they see in the store; checked against the budget |
| Link | No | One product’s link, copied with the store’s Share button or from the address bar. Every Amazon product has its own page link (amazon.in/dp/<10-character product ID>), whether or not it sits in an Amazon wish list, so a member picks their best 3 items and pastes each link |
| Notes | No | Size, colour, “I already have the blue one” |
| Idea only | No | A wish with no link (“a book you loved”) keeps the surprise |

Why typed prices: there is no official price API students can use, and scraping store pages is unreliable and against most stores’ terms. The Santa sees the current price when they open the link. Our app can still tidy Amazon links by pulling out the product ID from the URL: that gives a short clean link and spots two people wishing for the same item.

**Getting the gift to the giftee** — chosen per group by the organiser:

1. **Ship (default for our users).** Each member stores one delivery address for the group: name, address lines, city, PIN code, and a landmark. No phone number. Only their Santa can read it, after the draw, and it is deleted automatically after reveal (DynamoDB time-to-live).
2. **In person.** For groups in one place: gifts are swapped at a party, hostel or office. No address collected at all.

**What anonymity means here:** the Santa always knows the giftee’s name (that is how they choose and deliver a gift). What stays hidden is the reverse: the giftee does not learn who their Santa is until reveal day.

**Why the stores could spoil it, and the shipping checklist.** Stores send order, shipping and delivery messages to the phone number on the delivery address, and a printed invoice in the parcel can show the buyer’s name and the price. We can’t control a store’s messages, so the app shows the Santa this checklist before they mark a gift bought:

- [ ] Use the giftee’s address, but **your own mobile number**, so every SMS, WhatsApp update and courier call comes to you.
- [ ] Tick the store’s gift option if it has one, so the price is left off the packing slip.
- [ ] Write the gift message as “From your Secret Santa”, not your name.
- [ ] If the courier needs an OTP or directions, pass it on through the app’s anonymous message to your giftee.

Remaining gap: the giftee may still see the store’s name or an invoice inside the box. Test with one real cheap order before the demo, and say what you found in the writeup.

## Privacy model: who can see what

No API returns another person’s pairing; the only way to read an assignment is the “my giftee” query, which looks up the caller’s own identity from their Cognito token.

| Data | The person | Their Santa | Their giftee | Other members | Organiser |
| --- | --- | --- | --- | --- | --- |
| Name, that they joined | Yes | Yes | Yes | Yes | Yes |
| Their wishes | Yes | Yes, after draw | No | No | No |
| Their budget vote | Yes | No | No | No | No (only the median) |
| Who their giftee is | Yes | No | — | No | No |
| Who their Santa is | After reveal | — | No | No | No |
| Delivery address (no phone number stored) | Yes | Yes, after draw | No | No | No |
| “Not these two” rules | Only rules about them | No | No | No | Yes |
| Gift status (bought, sent) | Received flag only | Yes | No | No | Counts only (“7 of 10 sent”) |

**Honest limit for the writeup:** whoever controls the AWS account (our team) can read the database directly. Hiding pairings from the operator would need cryptographic protocols that are out of scope for this weekend. We state this instead of claiming perfect secrecy.

## Data model

CDK defines eight on-demand DynamoDB tables with default encryption at rest. Only Lambda roles have application access to the tables. Every client call goes through an authenticated Amplify Data operation. Each handler gets the caller’s `sub` from Cognito, validates input and checks active membership before reading group data. Organiser operations also compare the caller’s `sub` with `Group.organiserId`. Creating a group, following an invitation and listing one’s own groups start with the authenticated identity alone.

| Entity | Partition key | Sort key | Other attributes | Access through functions |
| --- | --- | --- | --- | --- |
| Group | id | — | name, organiserId, status (OPEN / DRAWN / REVEALED), budgetMinInr, budgetMaxInr, budgetInr, lockAt, revealAt, exchangeMode (SHIP / IN_PERSON), inviteCode, version, drawId | Members read their group. Organisers manage it. |
| Membership | groupId | userId | displayName, status (ACTIVE / LEFT), giftReceived. The `byUser` index uses userId as partition key. | Members see names. Owners edit their display name. Lifecycle changes use dedicated operations. |
| Wish | groupId | `userId#rank` | userId, rank (1–3), title, priceInr, url, productId, notes, lockedBySanta | Owners manage their own wishes. After draw the assigned Santa sees only eligible wishes. |
| Exclusion | groupId | `giverId#receiverId` | giverId, receiverId, bothWays | Organisers manage the list. Any later member view must filter to rules involving the caller. |
| Assignment | groupId | giverId | receiverId, drawId, giftStatus (ASSIGNED / BOUGHT / SENT), chosenWishId | The caller sees only their giftee and, at reveal, their Santa. |
| BudgetVote | groupId | userId | amountInr | Each member votes privately. Summaries expose counts before lock and the final budget afterwards. |
| DeliveryAddress | groupId | userId | recipientName, line1, line2, landmark, city, state, pinCode, expiresAt | Owner and assigned Santa after draw in shipping groups. TTL uses Unix seconds seven days after reveal. |
| Question (Should) | groupId | id | receiverId, giverId, direction, text, answer | Only the matched participants. Hide the giver’s identity from the receiver. |

Sandbox tables are deleted with their stack. Branch deployments retain tables, including on `main`. The composite sort key values join the listed fields with a literal `#`.

**Functions (authenticated custom queries and mutations)**

- `createGroup`, `getGroup`, `listMyGroups`, `listGroupMembers` and `updateDisplayName` cover group setup and membership. The byUser index supplies the caller’s groups.
- `listMyWishes` lists the caller’s wishes. Organisers use `listExclusions`, `addExclusion` and `removeExclusion`.
- `listQuestions`, `askQuestion` and `answerQuestion` are Should-have stubs. The eventual handlers must derive participants from the draw.
- `joinGroup(inviteCode)` — adds Membership only while Open and before lockAt; after lock, creates a join request the organiser can approve (triggers a repair).
- `castBudgetVote(groupId, amount)` — only while Open and inside the range; `getBudgetSummary(groupId)` — vote count before lock, final budget after.
- `saveAddress(groupId, address)` — own address only; editable until the Santa marks the gift sent.
- `runDraw(groupId, requestId)` — called by the organiser or by an EventBridge Scheduler one-time schedule at lockAt; fixes the budget, freezes members, draws. See Draw engine and Concurrency.
- `myGiftee(groupId)` — returns the caller’s giftee name, wishes within budget and address; nothing else.
- `updateGiftStatus(groupId, status, chosenWishId)` — Santa marks bought/sent; locks the chosen wish.
- `leaveGroup(groupId)` / `removeMember(groupId, userId)` — runs the dropout repair.
- `revealSanta(groupId)` — returns the caller’s Santa only if revealAt has passed or status is REVEALED.

## Draw engine and repairs

The engine is already built and tested (`draw.ts`, 10 passing tests): pure TypeScript with no AWS calls, so it runs unchanged inside a Lambda and on a laptop.

**How a draw is made**

1. **Fair single loop.** Shuffle everyone into a circle and check every giver→receiver pair against the rules; repeat up to 2,000 times. Every valid loop is equally likely, so the draw is provably fair. One loop means no “we drew each other” pairs.
2. **Searched loop.** If rules are so tight that random tries fail, a depth-first search finds a loop (fewest-options-first). Valid, but not uniformly random.
3. **Any valid matching.** If no single loop exists, fall back to a perfect matching (augmenting paths). Valid, may contain smaller loops.
4. **Impossible draw, explained.** If no matching exists, return the group that breaks Hall’s theorem: “Chetan, Dev and Esha are only allowed to give to 2 people between them.” The UI shows this so the organiser knows which rule to remove.

**Repairs after the draw**

| Event | Fix | People whose giftee changes |
| --- | --- | --- |
| Dropout X (G gives to X, X gives to R) | G now gives to R | 1 (G, who already knew X) |
| Dropout, but G→R is forbidden | Swap with another giver H | 2 |
| Late joiner N | Pick A→B, make it A→N→B | 1 existing person + N |
| No small fix exists | Full redraw | Everyone (last resort; warn the organiser first) |

Only the people in the last column are told anything. To add to the engine: if a Santa has already marked the gift as bought, prefer a repair that leaves them unchanged.

## Concurrency design

Every change to pairings goes through one DynamoDB transaction guarded by the group’s `version` number, so double taps, retries and simultaneous dropouts can never leave a broken loop.

| Race | What could go wrong | Guard |
| --- | --- | --- |
| Scheduler fires at lock time while the organiser presses Draw; or a double tap or retry | Two different draws saved; people see different giftees | `TransactWriteItems`: put all assignments + update Group with condition `status = OPEN AND version = :v`. Second call fails the condition, re-reads, sees DRAWN and returns the existing result (idempotent by `requestId`) |
| Someone joins or votes in the last second before lock | Member or vote lands after the budget and member list were fixed | `joinGroup` and `castBudgetVote` write with condition `status = OPEN AND lockAt > :now`; the draw reads members and votes in the same guarded step |
| Two dropouts at the same moment | Both repairs read the same loop and overwrite each other | Each repair writes its 1–2 assignment changes + `version = version + 1` in one transaction, conditioned on the version it read. Loser re-reads and retries (max 3) |
| Approved late join while a dropout is being repaired | Newcomer spliced into a stale loop | Same version guard |
| Giftee edits a wish while the Santa marks it bought | Santa buys an item that just changed | Wish update conditioned on `lockedBySanta = false`; marking bought sets the lock in the same transaction |
| Giftee changes address after the Santa shipped | Parcel goes to the old address | Address update conditioned on the Santa’s giftStatus not being SENT; after that the giftee is told to contact the courier |

**Size limit:** a DynamoDB transaction holds at most 100 items, so we cap groups at 50 members for the hackathon (50 assignments + the group row). Larger groups would write assignments under a new `drawId` first and then flip the group’s `drawId` in one conditional update.

**How we prove it in the demo:** a script fires 50 parallel `runDraw` calls at one group; exactly one draw id exists afterwards, and `verify()` passes on the saved loop.

## AWS architecture

Six managed AWS services, all serverless, so nothing runs (or costs) when nobody is using the app; this is the stack the hackathon suggests for this idea.

*Diagram: Pairings are only read and written by Lambda functions (architecture · 6 AWS parts)*

The app calls authenticated Amplify Data queries and mutations. Each Lambda checks the caller access before returning data or making a change.

**Implementation notes**

- Amplify Gen 2 (TypeScript) for everything: `amplify/auth`, `amplify/data`, `amplify/functions`.
- Functions need direct DynamoDB access for transactions: pass table names and grant permissions in `amplify/backend.ts` from the CDK stack in `amplify/data/tables.ts`.
- `createGroup` also creates one EventBridge Scheduler one-time schedule (`at(lockAt)`) that calls `runDraw`; the function’s role needs permission to create schedules and pass the scheduler’s role.
- DeliveryAddress has a DynamoDB time-to-live attribute (`expiresAt`), so addresses delete themselves after reveal without a cleanup job. DynamoDB already encrypts data at rest; never log address fields.
- Every developer runs their own `npx ampx sandbox` in the team account; `main` deploys to Amplify Hosting.
- Reveal is checked when someone asks for it, so it needs no schedule.

## Scope: must / should / could / won’t

The demo is built only from Must-haves; a Should-have starts only once every Must-have works on the deployed link.

| Priority | Feature | Owner |
| --- | --- | --- |
| Must | Email and password sign-in (Cognito) | Backend |
| Must | Create group (budget range, lock time, reveal date), invite link, join | Frontend |
| Must | Up to 3 wishes with price, product link, notes; budget check | Frontend |
| Must | Delivery address, visible only to the Santa, auto-deleted | Backend + Frontend |
| Must | “Not these two” rules (organiser) | Frontend |
| Must | Exactly-once draw (organiser button) with impossible-draw message | Backend |
| Must | Giftee reveal screen (gift-unwrap animation) + shipping checklist | Design |
| Must | Dropout repair | Backend |
| Must | Gift status: bought, sent, received | Frontend |
| Should | Automatic draw at lock time (EventBridge Scheduler) | Backend |
| Should | Anonymous budget vote (median at lock) | Design + Backend |
| Should | Reveal day: see who your Santa was | Frontend |
| Should | Anonymous messages between Santa and giftee (questions, courier OTP) | Backend + Design |
| Should | Impossible-draw explainer with the exact people named | Design |
| Could | Organiser-approved late joins | Backend |
| Could | Clean Amazon links (product ID) and duplicate-wish hint | Frontend |
| Could | Link preview (title and image from the URL) | Backend |
| Could | Email notifications | Backend |
| Won’t | Payments, fees, Amazon order placement, phone numbers, public pool, scores, price scraping | — |

Link previews, if attempted, must fetch only from an allow-list of store domains; fetching any URL a user types lets them make our Lambda call internal addresses (server-side request forgery).

## Test plan and success measures

We ship when the four checks below pass on the deployed link, not just on a laptop.

| Check | How | Pass when |
| --- | --- | --- |
| Draw correctness | `node --test` on the engine (exists: 10 tests) + new test for “leave bought gifts alone” | All pass; 200-person draw under 1 s |
| Concurrency | Script: 50 parallel `runDraw`; 2 parallel dropouts; wish edit vs mark-bought | One draw id; loop still valid; no lost update |
| Privacy | Signed in as member B, call every query with member A’s ids | Every call is refused or returns only B’s own data |
| Usability | 2 people outside the team create a group and draw on their phones, unaided, before feature freeze | Both finish; we fix the first thing that confused them |

**Success measures we will quote in the writeup:** time from sign-in to draw for a new organiser (target under 2 minutes), number of invalid draws in tests (0), number of privacy test calls that leaked data (0). Report the real numbers we measure, not the targets.

## Key milestones

Six milestones in order; each one is finished only when its check passes on the deployed link, and a later milestone never starts before the one before it is done.

| # | Milestone | Done when |
| --- | --- | --- |
| 1 | Foundation | Repo shared, every member has a sandbox running, sign-in works, an empty app is live on Amplify Hosting |
| 2 | Groups and wishes | A member can create a group (budget range, lock time, reveal date), share the invite link, others join, add up to 3 wishes and a delivery address |
| 3 | The draw | Organiser adds “not these two” rules and presses Draw; each member sees only their own giftee, wishes and address; an impossible draw shows which people are stuck |
| 4 | Real-world resilience | Dropouts are repaired, gift status works, the shipping checklist shows, and the concurrency and privacy test scripts pass |
| 5 | Delight | Snowfall and gift-unwrap reveal, budget vote with median at lock, automatic draw at lock time, reveal day |
| 6 | Ship | Two people outside the team complete the flow unaided; README, writeup and the under-3-minute video are done; project submitted |

Milestones 1–4 are the Must-haves and make a complete, judgeable project on their own. Milestone 5 is where the Should-haves live: cut from it first if time runs short.

## Risks and open questions

The biggest risk is scope, not technology: until milestone 4 is done, nobody works on a Should-have.

| Risk | Likelihood | Fallback |
| --- | --- | --- |
| Feature creep eats Sunday | High | Feature freeze after milestone 5 or when the deadline is near, whichever comes first; no exceptions |
| First Amplify deploy fails late | Medium | Deploy the empty skeleton as part of milestone 1, then deploy after every milestone |
| Real addresses leak through logs, screenshots or the demo video | Medium | Use made-up addresses for all testing and the video; never log address fields; addresses expire after reveal |
| Sign-up verification emails hit Cognito’s default sending limit during testing | Medium | Reuse confirmed test accounts and reserve the verification quota for new members and judges |
| Scheduler permissions take too long to get right | Medium | Ship the organiser’s Draw button first (Must); the automatic draw is a Should |
| Free-plan account blocks a service we need | Low | Check in the sandbox tonight; switch to the second credited account |
| Invoice or store name in the parcel reveals the Santa | Unknown | Shipping checklist; test with one cheap order and report what we found |
| AI-assistance rules unclear | Unknown | Read the Rules page tonight; disclose AI use in the README; every member can explain the engine |

**Open questions for the team**

- [ ] App name and visual theme
- [ ] Default lock window: 48 hours proposed (demo groups can use 5 minutes)
- [ ] Group size cap: 50 (one transaction) is the proposal
- [ ] Should the organiser be allowed to approve late joins at all, or is the member list final at lock?

## Sources

- [Winter Hacks event page](https://www.wemakedevs.org/aws/winter) — dates, judging, suggested stack
- [Amazon help: Create and add items to your Gift List](https://digprjsurvey.amazon.com/csad/help/node/G3KUTFU94MXV4KSF) — buyers see city and country only
- [esports.gg on Amazon list address change](https://esports.gg/news/streamers/your-amazon-wishlist-could-expose-your-address-starting-march-25) — third-party sellers receive the address
- [Amazon Business Ordering API overview](https://docs.business.amazon.com/docs/placing-an-order) — ordering needs business onboarding

## Backend implementation notes

Six routers handle groups, wishlists and addresses, preferences, exchange, delivery and questions. See docs/api.md for payloads. The Group table also stores invite#code pointers, conditionally inserted alongside the group and organiser. Only the authenticated invite preview and join operations resolve these keys. Member lists expose routing IDs to organisers only. Every writer advances the group version in a transaction, including votes and changes to membership, addresses and wishes. Wish edits issue fresh opaque IDs so a stale purchase cannot lock the revised item.
