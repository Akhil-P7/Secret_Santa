# UI progress

Owner: UI agent, branch `ui`. Newest entries at the top.

## Milestone 1: data layer, art, shell (Sat 19 Dec, late evening)

**What's in**

- `src/lib/api.ts`: one typed function per operation in the draft contract (28 operations, including the planned `getGroupByInvite`, `createWish` / `updateWish` / `deleteWish`, `getMyAddress`, `markGiftReceived`). The `LIVE` table switches each operation between mock and live; everything is mock until `docs/api.md` marks an operation live on main.
- `src/lib/live.ts`: calls `client.queries[op]` / `client.mutations[op]` from `aws-amplify/data`; parses `{ code, message, data }` and the AWSJSON payload; maps transport errors to `NOT_SIGNED_IN`, `NETWORK`, `UNKNOWN`.
- `src/lib/mock.ts`: stateful mock (localStorage) seeded with one group per state: `g-diwali` (open, you organise), `g-hostel` (open, member, in person, empty wishes), `g-office` (drawn, giftee with notice), `g-college` (revealed), and invites `PUNE2026` (joinable) and `LATE2026` (locked). Dev URL helpers: `?mockError=CODE[&mockOp=op]`, `?mockDelay=ms`, `?mockReset=1`.
- `src/lib/errors.ts`: a friendly sentence for every error code (`OVER_BUDGET` with ₹ budget, `DRAW_IMPOSSIBLE` with names, `CONFLICT`, `GROUP_LOCKED` …).
- Art (`src/components/art/`): PineTree, SnowDrift, Snowman, Cabin, SnowyScene, GiftBox (logo and reveal). Inline SVG, theme colours only.
- Shell: header (logo, "Let it snow" switch, settings menu), snowfall behind content, group bottom nav (phones) / top tabs (desktop), frosted cards, pill buttons, fields, confirm dialog, snowy skeletons, empty and error states.
- Screens: 1 Landing, 2 Create group (+ invite link with Copy and WhatsApp), 3 Join, 4 Group home, 10 My groups.

**Live vs mock:** all mock (no operation is live on main yet).

**Screenshots reviewed** (390 px and 1280 px): landing, my groups, create group, group home (open as organiser; drawn as member), join. Fixed: scene art colliding with headings on phones (headings now sit above the band); tree scale on tall bands.

**Dev preview:** `NEXT_PUBLIC_UI_PREVIEW=1 NEXT_PUBLIC_API_MODE=mock npx next dev -p 3001` skips sign-in (development builds only).
