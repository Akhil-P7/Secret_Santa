# UI progress

Owner: UI agent, local branch `ui`, published to `main` only (rebase first, never force). Newest entries at the top.

## Sun 20 Dec: display name is now “Who’s My Santa?”

Text only: browser title and metadata (title, application name, Open Graph site name), the header wordmark (“Who’s My / *Santa?*” on phones, one line on desktop), the landing hero and the docs/theme.md heading. The sign-in screen carries the name through the header wordmark and the tab title; its own copy never named the product. The repo, package name, Amplify app, routes, AWS resources and code identifiers are unchanged. There is no README.md on main, so there were no README headings to change. Checked at 390 × 844: the hero title is two lines, Get started ends at 411 px and the hero at 578 px, so it all still fits on the first screen; 1280 px also checked.

## Sun 20 Dec, 02:45 IST: polish pass at 390 px (demo-path order)

Reviewed live at 390 px (and 1280 px for the changed screens): landing, sign-in, create group, invite, group home, my wishes, rules, members, my giftee, reveal day, my groups.

- **Landing, first screen:** the title broke as "Secret Santa / , Sorted" and the snowy scene sat behind a second card (named after the theme, with blur smudges at its corners). Now one hero: gift, "Secret Santa, / *Sorted*", the one-line pitch, Get started, Sign in, then the full scene. All of it fits on a 390 × 844 screen.
- **Create group, dates in IST:** the native date-and-time field showed "22-12-2026 01:00" (a 1 am default, 24-hour, no timezone). Now: a date picker plus a "Time (IST)" list in 12-hour, half-hour steps, defaulting to 9:00 pm. Both are read as IST whatever the phone's timezone, and a line underneath repeats the choice in words ("Locks Tue, 22 Dec at 9:00 pm IST, in 2 days 18 hours"; "Reveal on Fri, 25 Dec at 6:00 pm IST"). Every date in the app now formats in IST, and invite and draw deadlines include the time.
- **Draw card:** organisers no longer see a "Run the draw" button that can only fail; with fewer than 3 people it says "Only you so far. Share the invite to draw early."
- **Empty states:** My groups shows a single primary "Create your first group" (it had two create buttons); the Reveal day title lost a stray icon the other titles don't have.
- **Reveal smoothness** (headless Chromium, CPU throttled 4×, Chrome's mid-tier mobile preset; averages of 3–4 runs; no GPU, so it overstates real costs):

  | Snow | Before | Confetti as CSS, details deferred | + cheaper snow |
  | --- | --- | --- | --- |
  | on | 26 fps, p95 frame 122 ms | 35 fps, 56 ms | 43 fps, 50 ms |
  | off | 35 fps, 100 ms | 47 fps, 39 ms | 47 fps, 38 ms |

  Changes: confetti is 20 pieces (was 30) animated with CSS keyframes on transform and opacity, instead of Motion animating each piece's x, y and rotation in JavaScript. The giftee details mount ~650 ms after the box opens, inside a React transition, instead of at the busiest moment. Snow draws pre-rendered sprites at ~30 fps with the canvas capped at 1.5× density. The remaining cost is mostly handing layers to the compositor, which headless Chromium does in software; check on a real mid-range Android phone.

## Sun 20 Dec, 02:00 IST: dropout touches only the affected Santas

The e2e run now records every remaining member's My giftee screen (giftee name, wishes, address, gift status; the notice banner excluded) before Aman is removed, then revisits all four afterwards. A member counts as affected when their giftee's name changed. Checks: an affected Santa sees the "Your giftee changed" notice and a fresh box; an unaffected one sees no notice, no fresh box and an identical screen; 1–2 Santas are affected, including Aman's Santa; giftees stay unique and the Priya/Rohan rule still holds.

| Run | Aman's Santa | Affected | Notice shown to | Unchanged screens | Problems |
| --- | --- | --- | --- | --- | --- |
| 1 | Rohan | Rohan (Aman → Meera) | Rohan only | Asher, Priya, Meera | 0 |
| 2 | Meera | Meera (Aman → Priya) | Meera only | Asher, Priya, Rohan | 0 |
| 3 (after the polish pass) | Rohan | Rohan (Aman → Asher) | Rohan only | Asher, Priya, Meera | 0 |

Both draws needed only one reassignment. The two-Santa case (when handing Aman's giftee to Aman's Santa would break a rule or make a self-match) did not come up; the same checks cover it.

## Sun 20 Dec, 01:30 IST: end-to-end demo path against the backend sandbox

Playwright (via `npx`, outside the repo) drove the production build on :3001 against the backend sandbox with five test accounts (Asher organises; Priya, Rohan, Meera and Aman join). Result: **all steps pass**.

| Step | Result |
| --- | --- |
| Create group (₹300–₹1,000, shipped) | pass; invite code is 10 characters |
| Four members join through the invite link and set their names | pass |
| Each adds a wish, saves an address and votes on the budget | pass; budget settled at ₹550 |
| Organiser adds a rule: Priya and Rohan can't draw each other | pass |
| Members list | pass; 5 people, Asher marked "(you)" (`isMe` live) |
| Draw, then each of the five unwraps | pass; giftees unique, nobody drew themselves, rule respected |
| Organiser removes Aman after the draw | pass; Aman's Santa sees "Your giftee changed" and a new box to unwrap, with a different giftee |
| Priya marks Bought, then Sent | pass |
| Priya's giftee marks "Gift received" | pass |
| My groups | pass |

Bugs found and fixed:
- **createGroup returned VALIDATION for every request** (first run). The cause was in the backend: the router read `event.info.fieldName`, but Amplify's Lambda resolver sends `fieldName` at the top level. The backend agent fixed it in its sandbox; nothing to change in the UI.
- Return visits to My giftee waited 1.3 s for the details to fade in after an unwrap that had already happened. Details now appear at once; the delay applies only straight after the unwrap animation.
- After a dropout, the affected Santa saw the new name already open. The "unwrapped" flag is now kept per giftee, so a new giftee comes as a new box (the notice still explains why).

Also in this push (backend shipped on main 066b820): organiser gift progress ("N of M gifts are on their way") from `getGroup` counts; the join page shows a locked invite instead of a Join button; the draw explains `NOT_ENOUGH_MEMBERS` with the minimum and the current count.

## Sun 20 Dec, early morning: sign-in and reduced motion

- Sign-in (Cognito Authenticator) restyled to the theme: pill segmented tabs, 48 px inputs with Ice borders and 16 px corners, password field and show-password button as one field, pill buttons, Berry error alert, sentence-case copy and kinder messages through Amplify I18n vocabularies. Screenshots reviewed at 390 and 1280: sign in, create account, wrong password.
- Reduced-motion reveal: now one 200 ms fade to the open card (the closed box used to fade out first, making two fades). No wiggle, ribbon, lid, rays rotation or confetti. Screenshots reviewed at 0, 120 and 500 ms.
- `isMe`: the UI already reads `Member.isMe` (members list "(you)", settings name prefill); it works as soon as the backend returns it.
- Next: end-to-end demo path with Playwright against the backend sandbox once test users are ready.

## Screens

| # | Screen | Route | Data | State |
| --- | --- | --- | --- | --- |
| 1 | Landing | `/` | none | done |
| 2 | Create group + invite (Copy, WhatsApp) | `/groups/new` | live | done |
| 3 | Join | `/join/[code]` | live | done |
| 4 | Group home (run the draw, status, wishes, budget, invite, rules) | `/g/[id]` | live | done |
| 5 | Wishes + delivery address | `/g/[id]/wishes` | live | done |
| 6 | Budget vote (on the wishes screen, `#budget`) | `/g/[id]/wishes` | live | done |
| 7 | Rules (organiser) | `/g/[id]/rules` | live | done |
| 8 | Members (+ organiser remove, member leave) | `/g/[id]/members` | live | done |
| 9 | Giftee reveal, wishes, address, checklist, gift status, notice | `/g/[id]/giftee` | live | done |
| 10 | My groups (+ open an invite code) | `/groups` | live | done |
| 11 | Reveal day + gift received | `/g/[id]/reveal` | live | done |

"Live" means the screen's operations call the API; verified against the mock in the browser and by typecheck against the deployed schema. Not yet verified end to end with a signed-in account on the deployed site (needs a test login).

## Milestone 2: screens 5–9 and 11 (Sat 19 Dec, night)

- All 28 operations the UI uses are now live (api.md marks phase D live on main too); the mock remains for previews (`NEXT_PUBLIC_API_MODE=mock`).

- Wishes: ranked cards (max 3), add/edit/remove, 0/100 counter, live over-budget warning ("Group budget: up to ₹X"), store links (https added if missing, http refused), "Your Santa is on it!" lock, list re-read after every save (wish ids change). Budget vote chips + custom amount. Ship groups: address form, no phone, privacy note.
- Rules: two pickers, "Can't draw each other" switch, list with remove.
- Members: initials + name only, one group status chip, organiser Remove with a confirm that explains only one or two giftees change; members can leave.
- Giftee: gift-unwrap reveal per theme.md (rays, wiggle, ribbon, lid, spring card, confetti, Replay; reduced motion = 200 ms fade). Wishes with "Open in store", address with copy, shipping checklist, Bought → Sent with chosen wish, one-time notice kept until dismissed (stored as soon as myGiftee answers).
- Reveal day: "Your Secret Santa was…" with the same box, countdown before reveal, Gift received.

**Screenshots reviewed** (390 and 1280): wishes (drawn, empty, over-budget, after save), rules, members + remove dialog, giftee (closed, mid-unwrap, card with confetti, full page), reveal (revealed, before reveal day). Fixed: add-wish form wrongly in edit mode, lost repair notice under double fetch, price and link on one line.

## Milestone 1: data layer, art, shell (Sat 19 Dec, late evening)

**What's in**

- `src/lib/api.ts`: one typed function per operation in the draft contract (28 operations, including the planned `getGroupByInvite`, `createWish` / `updateWish` / `deleteWish`, `getMyAddress`, `markGiftReceived`). The `LIVE` table switches each operation between mock and live; everything is mock until `docs/api.md` marks an operation live on main.
- `src/lib/live.ts`: calls `client.queries[op]` / `client.mutations[op]` from `aws-amplify/data`; parses `{ code, message, data }` and the AWSJSON payload; maps transport errors to `NOT_SIGNED_IN`, `NETWORK`, `UNKNOWN`.
- `src/lib/mock.ts`: stateful mock (localStorage) seeded with one group per state: `g-diwali` (open, you organise), `g-hostel` (open, member, in person, empty wishes), `g-office` (drawn, giftee with notice), `g-college` (revealed), and invites `PuneFlat26` (joinable) and `Badminton1` (locked). Codes follow the API: 10 case-sensitive characters. Dev URL helpers: `?mockError=CODE[&mockOp=op]`, `?mockDelay=ms`, `?mockReset=1`.
- `src/lib/errors.ts`: a friendly sentence for every error code (`OVER_BUDGET` with ₹ budget, `DRAW_IMPOSSIBLE` with names, `CONFLICT`, `GROUP_LOCKED` …).
- Art (`src/components/art/`): PineTree, SnowDrift, Snowman, Cabin, SnowyScene, GiftBox (logo and reveal). Inline SVG, theme colours only.
- Shell: header (logo, "Let it snow" switch, settings menu), snowfall behind content, group bottom nav (phones) / top tabs (desktop), frosted cards, pill buttons, fields, confirm dialog, snowy skeletons, empty and error states.
- Screens: 1 Landing, 2 Create group (+ invite link with Copy and WhatsApp), 3 Join, 4 Group home, 10 My groups.

**Live vs mock:** after rebasing on main, the 24 operations api.md marks "live on main" (phases A, B and C: groups, invites, members, names, wishes, address, budget vote, rules, draw, my giftee, gift status, received, leave, remove) are switched to live. Phase D (revealSanta, questions) is "implemented" there and stays mock until it is marked live.

**Screenshots reviewed** (390 px and 1280 px): landing, my groups, create group, group home (open as organiser; drawn as member), join. Fixed: scene art colliding with headings on phones (headings now sit above the band); tree scale on tall bands.

**Dev preview:** `NEXT_PUBLIC_UI_PREVIEW=1 NEXT_PUBLIC_API_MODE=mock npx next dev -p 3001` skips sign-in (development builds only).
