# Secret Santa, Sorted — technical stack plan

Dec 18, 2026 · @Asher

## Stack at a glance

TypeScript end to end: a Next.js 15 app on Amplify Hosting, an Amplify Gen 2 backend (Cognito, AppSync, Lambda, DynamoDB, EventBridge Scheduler), and the shared draw engine. One language means any of the three of us can fix any part.

| Layer | Technology | Role in the app |
| --- | --- | --- |
| Language | TypeScript (strict mode) | Same types for front end, functions and draw engine |
| Web app | Next.js 15 (App Router) + React | All screens; pinned to 15 because Amplify Hosting supports up to 15 |
| Styling | Tailwind CSS with our theme tokens | Fast, consistent white and light-blue design |
| Animation | Motion (formerly Framer Motion) + a canvas snowfall | Gift-unwrap reveal, snow |
| Forms and validation | React Hook Form + Zod | Wish, address and group forms; same Zod schemas re-checked in functions |
| Sign-in | Cognito email and password via Amplify Auth | The default Cognito sender verifies email at sign-up. Returning members sign in with their password. |
| API | AWS AppSync via Amplify Data (GraphQL) | One typed API for authenticated custom operations |
| Business logic | AWS Lambda (Node.js 22) | Draw, repairs, address and vote handling |
| Database | Amazon DynamoDB | All tables; transactions and time-to-live |
| Scheduling | Amazon EventBridge Scheduler | Runs the draw at each group’s lock time |
| Hosting and CI/CD | AWS Amplify Hosting + GitHub | Every push to `main` deploys |
| Testing | `node:test` + small TypeScript scripts | Engine, concurrency and privacy tests |

## Frontend

A Next.js 15 App Router app where almost every screen is a client component talking to the Amplify Data client; we don’t need server rendering for private, signed-in screens.

**Setup**

- Create the app, then pin Next.js: if `create-next-app` installs Next.js 16 or later, install `next@15` and the matching `eslint-config-next`. [Amplify Hosting supports Next.js 12 through 15](https://docs.aws.amazon.com/amplify/latest/userguide/ssr-amplify-support.html).
- Libraries: `aws-amplify`, `@aws-amplify/ui-react` (sign-in screens we restyle), `motion`, `react-hook-form`, `zod`, `@hookform/resolvers`.
- Fonts loaded with `next/font` so there is no layout jump.

**Screens (routes)**

| Route | Screen |
| --- | --- |
| `/` | Landing page: what it is, sign in |
| `/groups` | My groups, create group |
| `/groups/new` | Create group: name, budget range, lock time, reveal date, exchange mode |
| `/join/[code]` | Join from invite link |
| `/g/[id]` | Group home: members, status, countdown to lock |
| `/g/[id]/wishes` | My wishes, address, budget vote |
| `/g/[id]/rules` | “Not these two” rules (organiser) |
| `/g/[id]/giftee` | Unwrap reveal, giftee’s wishes and address, shipping checklist, gift status |
| `/g/[id]/reveal` | Who was my Santa (after reveal date) |

**Conventions**

- Data access goes through small hooks (`useGroup`, `useMyGiftee`) so screens never call the API directly.
- Every form uses one Zod schema shared with the matching Lambda function (`shared/schemas.ts`), so the browser and the server check the same rules.
- Loading, empty and error states are designed for every screen; judges try odd paths.

## Backend on AWS

Amplify Gen 2 defines the whole backend in TypeScript files inside the repo and deploys it with AWS CDK underneath, so infrastructure is reviewed and versioned like code.

| Service | How we configure it | Why it fits |
| --- | --- | --- |
| Amazon Cognito (`amplify/auth/resource.ts`) | `defineAuth({ loginWith: { email: true } })` with the default Cognito email sender | Judges can register with their own email address, confirm the sign-up code and sign in with a password. |
| AWS AppSync via Amplify Data (`amplify/data/resource.ts`) | Custom queries and mutations use `allow.authenticated()` and Lambda resolvers | Every application read and write passes through a handler. The schema exposes no model CRUD operations. |
| AWS Lambda (`amplify/functions/*`) | Node.js 22, one function per operation with shared Zod validation and access checks | Each role gets just the required DynamoDB actions on specific tables or indexes. |
| Amazon DynamoDB | `amplify/data/tables.ts` defines all eight CDK tables with on-demand billing and default encryption. `amplify/backend.ts` binds names and grants. | `Membership.byUser` supports my groups. `DeliveryAddress.expiresAt` enables TTL. Sandbox teardown destroys tables, while main retains them. |
| Amazon EventBridge Scheduler | `create-group` creates a one-time `at(...)` schedule whose target is `run-draw`; schedule deletes itself after running | Automatic draw at lock time without a server waiting |
| AWS Amplify Hosting | Connected to the GitHub repo; builds front end and backend together on push to `main` | One deploy for everything, shareable link for judges |

**Libraries inside functions:** AWS SDK for JavaScript v3 (`@aws-sdk/client-dynamodb`, `@aws-sdk/lib-dynamodb`, `@aws-sdk/client-scheduler`), Zod, and the shared draw engine.

**Cost:** for a hackathon-sized app, Lambda, DynamoDB on-demand, Cognito and AppSync usage should stay close to zero; set an AWS Budgets alert anyway.

## Methods

Eight techniques carry the project’s correctness and privacy; each is small enough to explain in the video in one sentence.

| Method | Where | What it guarantees |
| --- | --- | --- |
| Graph model of the draw (Hamiltonian cycle, then perfect matching) | `draw.ts` | Every valid draw is possible; impossible ones are explained with Hall’s theorem |
| Uniform rejection sampling | `draw.ts` | Every valid loop is equally likely: a fair draw |
| Minimal-change repair | `draw.ts` | A dropout changes 1–2 assignments, so almost nobody is disturbed or told anything |
| Conditional writes + `TransactWriteItems` | `run-draw`, `leave-group`, `remove-member` | All-or-nothing updates; a draw happens exactly once |
| Optimistic locking (`version` number) | Group row | Two changes at the same moment can’t overwrite each other; the loser retries |
| Idempotency key (`requestId`) | `run-draw` | Retries and double taps return the same result instead of a new draw |
| Least-privilege access | Cognito `sub`, consistent membership and organiser lookups, per-function IAM grants | Group operations require ACTIVE membership. Organiser operations additionally check `organiserId`. Creation, invite entry and listing your own groups use the signed-in identity. |
| Data minimisation + time-to-live | DeliveryAddress | No phone numbers; addresses delete themselves after reveal |

**Validation at every boundary:** functions re-check every input with the shared Zod schemas (price is a positive whole number of rupees, at most the budget; PIN code is 6 digits; URLs start with `https://`). Never trust the browser’s check alone.

## Repository layout and workflow

One GitHub repository holds the front end, the backend definition and the shared code; `main` is always deployable.

```
secret-santa-sorted/
├─ amplify/
│  ├─ backend.ts            # wires everything; table grants, TTL, scheduler permissions
│  ├─ auth/resource.ts      # Cognito, email and password
│  ├─ data/resource.ts      # authenticated custom queries and mutations
│  ├─ data/tables.ts        # eight CDK tables, index, TTL and retention
│  └─ functions/
│     ├─ run-draw/          # resource.ts + handler.ts
│     ├─ my-giftee/
│     ├─ leave-group/
│     ├─ save-address/
│     └─ cast-budget-vote/
├─ shared/
│  ├─ draw.ts               # the draw engine (already written)
│  └─ schemas.ts            # Zod schemas used by forms and functions
├─ src/
│  ├─ app/                  # Next.js routes
│  ├─ components/           # UI, Snowfall, GiftReveal
│  └─ hooks/                # useGroup, useMyGiftee
├─ test/                    # engine tests, concurrency and privacy scripts
└─ README.md
```

**Workflow**

1. Each person works on a short-lived branch (`feat/wishlist`) and opens a pull request; another member skims it before merging.
2. Each person runs `npx ampx sandbox` for their own copy of the backend in the team AWS account. `amplify_outputs.json` is generated locally and git-ignored.
3. Merging to `main` triggers Amplify Hosting to build and deploy front end and backend together.
4. No secrets in the repo: no `.env` files with keys, no AWS credentials. Each person signs in to AWS with their own IAM Identity Center user.

## Testing and quality

We test the three things judges and users would notice breaking first: the draw, races, and privacy.

| Test | Tool | What it proves |
| --- | --- | --- |
| Draw engine unit tests (10 exist) | `node --test` | Valid loops, fairness, impossible-draw explanation, repairs, 200 people under 1 second |
| Concurrency script | TypeScript script with `Promise.all` against the sandbox | 50 parallel draws give one result; parallel dropouts keep a valid loop |
| Privacy script | Same, signed in as two test users | Member B can’t read A’s giftee, vote or address through any API call |
| Type checking | `tsc --noEmit` in CI build | Front end and backend agree on every type |
| Linting | ESLint (Next.js config) | Common React mistakes caught before merge |
| Outside-user test | Two people not on the team, their own phones | Someone new can use it without help (a judging criterion) |

Tests that need AWS run against a sandbox, never against the deployed app that judges will open.

## Alternatives considered

Each choice below trades some flexibility for speed; for a short hackathon with three TypeScript developers, speed and fewer moving parts win.

| Instead of | We considered | Why not, for this project |
| --- | --- | --- |
| Amplify Gen 2 | Plain AWS CDK or AWS SAM | More control, but we would hand-write auth, API and client wiring that Amplify generates |
| AppSync (GraphQL) | API Gateway + REST | Works well, but loses the generated typed client and custom operation bindings |
| DynamoDB | Amazon RDS (PostgreSQL) | Relational fits the data, but needs a running database (cost, setup) and has no built-in TTL |
| EventBridge Scheduler | A cron that scans all groups every minute | Wasteful, and a draw would run up to a minute late |
| Draw in a Lambda | Draw in the browser | The browser would have to know everyone’s pairing: breaks privacy |
| Email and password | Google sign-in | Nice to have, but needs Google OAuth setup; email works for everyone |
| Email and password | Email OTP | Future improvement. Sending sign-in codes to arbitrary judges needs SES out of sandbox. |
| Next.js 15 | Next.js 16 | Newer, but Amplify Hosting supports up to 15 |

## Sources

- [Amplify Hosting: Next.js support](https://docs.aws.amazon.com/amplify/latest/userguide/ssr-amplify-support.html)
- [Amplify Gen 2 authentication](https://docs.amplify.aws/react/build-a-backend/auth/set-up-auth/)
