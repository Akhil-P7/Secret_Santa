# Backend progress

## Backend

### Architecture

1. Cognito verifies email at sign-up and authenticates returning players with a password.
2. AppSync sends 29 authenticated operations to six Lambda routers. Each takes the caller ID from Cognito and checks access for the requested action.
3. Eight DynamoDB tables hold the exchange data. Conditional transactions use a group version to prevent concurrent changes from overwriting one another.
4. Organisers can draw manually. EventBridge Scheduler also targets the same draw logic at lock time. Repeated draws return the stored draw ID.
5. The draw checks every assignment against exclusions. After a departure, the backend repairs the affected matches and tells players whose giftee changed.

### Live results

Five confirmed accounts used the Mumbai backend sandbox on 20 December 2026. Times below are client measurements for whole batches, excluding sign-in. The draw and departure timings come from one complete passing run.

| Test | Observed result | Elapsed |
| --- | --- | ---: |
| 50 simultaneous draw requests from one organiser | 50 successes, one distinct draw ID, one valid five-person cycle | 1,280 ms |
| Two simultaneous departures | Both succeeded, one valid three-person cycle remained | 510 ms |
| Edit versus purchase | The edit won. The stale purchase failed, then succeeded after a refresh. Both subsequent edit and delete attempts were blocked. | Untimed |
| Privacy across 29 operations | 35 counted calls. All 31 rejections returned no operation data. Four allowed calls passed their checks. | 7,759 ms including setup |

### What the live test caught

Our local tests put the operation name in `info.fieldName`. The deployed AppSync mapping sent `fieldName` at the top level. Even a valid group creation request failed with `VALIDATION` before the router could select a handler. We fixed the shared router and replay a sanitised `getGroup` event captured in the sandbox. The regression test verifies that the request reaches the membership check with the caller and group from the event.

### Known limitations

- An operator with DynamoDB read access can see assignments and stored addresses. The app restricts what players see, but the data is readable by privileged operators.
- The first 50-request burst stopped on `Lambda:IllegalArgument`. Cause **not determined**. Two later batches returned 50 successes each without a draw-code change. This is too little evidence to claim a sustained success rate.
- We tested the scheduled draw path locally. We have yet to observe a live timer firing at lock time.

## Live backend sandbox tests, 20 December 2026 (IST)

Ran against the backend sandbox in Mumbai (ap-south-1) with five confirmed Cognito identities and synthetic group data. Each suite signed in fresh. These are client wall times rounded to milliseconds. They exclude sign-in. No production accounts or production API calls were used.

### Concurrency

The complete passing run of `test/concurrency.ts` started at 01:25:24 IST. This is one run. Times apply to whole parallel batches.

| Check | Measured result |
| --- | --- |
| Draw | One organiser issued 50 parallel `runDraw` calls with different request IDs. All 50 succeeded in 1,280 ms and returned one distinct draw ID. |
| Assignment integrity | Reconstructed assignments through each member's `myGiftee`. Both `verify()` and the single-cycle check passed for 5 members. |
| Departures | Both parallel `leaveGroup` calls succeeded in 510 ms. The same checks passed for the remaining 3 members in one cycle. |
| Purchase versus edit | `updateWish` won. The stale `BOUGHT` request returned `WISH_LOCKED`. A retry after reading the revised wish succeeded. Both subsequent attempts to edit or delete the purchased wish returned `WISH_LOCKED` (2/2). |

The first full attempt at 01:24:16 stopped at `runDraw` with GraphQL error `Lambda:IllegalArgument`. The batch used `Promise.all`, so its success count and number of draw IDs are unknown. The cause remains unconfirmed. A separate diagnostic burst in a fresh group captured all 50 responses (50 successes, one distinct draw ID, 1,335 ms including response inspection). It did not test departures or wish locking. No draw code changed between attempts. The passing run does not establish a sustained success rate.

### First-burst investigation

CloudWatch Logs for the sandbox exchange function, 01:24:15–01:24:32 IST on 20 December (19:54:15–19:54:32 UTC on 19 December), contained 43 distinct START records. Every request ID had an END and REPORT. Ten reports included initialisation. The peak overlap of START and END records was 10. Reported function durations ranged from 8.63 to 442.76 ms.

No invocation in that log set showed a timeout, runtime error, access denial, or `IllegalArgument` entry. This rules out a logged crash or timeout among the 43 observed executions. The logs contain no operation or client request IDs to correlate the 50 submissions with individual Lambda executions. The difference of seven cannot be counted as confirmed throttles or failures. AppSync field logging was absent from the synthesised configuration and IAM denied `cloudwatch:GetMetricStatistics`. Throttling and failures before invocation remain possible. No permissions, capacity settings or retry logic were changed.

### Privacy

`test/privacy.ts` passed at 01:24:39 IST. The test took 7,759 ms including fixture setup and member checks. It covered 29 distinct operations. The outcome counters include 35 calls and exclude fixture setup and additional successful member checks.

| Caller | Calls | Observed results |
| --- | ---: | --- |
| Authenticated outsider | 31 | 26 `NOT_MEMBER`, 1 `GROUP_LOCKED` on joining after the draw, 4 allowed controls |
| Ordinary member | 4 | 1 `NOT_ORGANISER` for removing a member, 3 validation rejections for attempts to set wish lock, membership status or gift status outside the contract |

All 31 rejected calls returned no operation data. The four allowed outsider calls created a separate group, listed groups without the target group and previewed the invite before and after the draw. The open preview had exactly four fields. The second preview showed DRAWN. The member roster had exactly one `isMe` and no user IDs. Ordinary group details omitted both organiser counts. Validation rejections include GraphQL input errors and do not imply the router ran.

### Setup and fixes

Earlier attempts stopped before measurement at the second sign-in and then at `createGroup` with `VALIDATION`. The helper now obtains the user-pool ID token directly in memory. Amplify's generated AppSync mapping sends a top-level `fieldName`. All six routers now accept it and retain the `info.fieldName` fallback. Integration tests exercise the deployed shape and reject routing via arguments. The GraphQL contract and permissions are unchanged. Timed Scheduler delivery remains unverified.

## Release report, 19 December 2026

Amplify Hosting job 8 deployed e3548bf to main in Mumbai. Build, deploy and verify succeeded from 23:22:51 to 23:28:49 IST. Core A-C passed Hosting jobs 5-7 earlier on Saturday. The UI is maintained in a separate worktree. Deployment confirms the AppSync schema and backend were published. It does not verify live user workflows.

| Operation | Phase | Implemented | Local router test | Live on main |
| --- | --- | --- | --- | --- |
| createGroup | A | Yes | Passed | Job 8 |
| getGroup | A | Yes | Passed | Job 8 |
| getGroupByInvite | A | Yes | Passed | Job 8 |
| listMyGroups | A | Yes | Passed | Job 8 |
| listGroupMembers | A | Yes | Passed | Job 8 |
| updateDisplayName | A | Yes | Passed | Job 8 |
| joinGroup | A | Yes | Passed | Job 8 |
| createWish | A | Yes | Passed | Job 8 |
| updateWish | A | Yes | Passed | Job 8 |
| deleteWish | A | Yes | Passed | Job 8 |
| listMyWishes | A | Yes | Passed | Job 8 |
| saveAddress | A | Yes | Passed | Job 8 |
| getMyAddress | A | Yes | Passed | Job 8 |
| castBudgetVote | A | Yes | Passed | Job 8 |
| getBudgetSummary | A | Yes | Passed | Job 8 |
| addExclusion | A | Yes | Passed | Job 8 |
| removeExclusion | A | Yes | Passed | Job 8 |
| listExclusions | A | Yes | Passed | Job 8 |
| leaveGroup | A/C | Yes | Passed | Job 8 |
| runDraw | B | Yes | Passed | Job 8 |
| myGiftee | B | Yes | Passed | Job 8 |
| removeMember | C | Yes | Passed | Job 8 |
| updateGiftStatus | C | Yes | Passed | Job 8 |
| markGiftReceived | C | Yes | Passed | Job 8 |
| revealSanta | D | Yes | Passed | Job 8 |
| listQuestions | D | Yes | Passed | Job 8 |
| listMyQuestions | D | Yes | Passed | Job 8 |
| askQuestion | D | Yes | Passed | Job 8 |
| answerQuestion | D | Yes | Passed | Job 8 |

### Verification and limits

- Local typecheck, ESLint and Next production build passed. Node test output for e3548bf was 19 tests, 19 pass, 0 fail, 0 skipped. The integration test uses an in-memory SDK substitute. Six extra runs of the core simulation passed before Phase D.
- The simulation checked a single draw ID over 50 calls, verify() after two simultaneous departures, purchase locking against a racing edit, and all 29 access paths. It also tested scheduled versus manual invocation, time-gated reveal, anonymous replies and private data cleanup. The final expanded simulation also checked organiser removal, one-time notifications, member projections and unlocked wish deletion.
- Timed warm update with six routers took 207 s versus 286 s for 22 functions, about 28% faster. It missed the 60 s target. Synthesis took 82.5 s and type checks 61.08 s. The local machine was also running a typecheck. The earlier interrupted reload was excluded.
- The six deployed routers replace the original function registrations. The earlier bulk removal was initially blocked. The owner explicitly authorised cleanup and commit f721816 removed all 45 obsolete files. No scans or general IAM grants were added. The statements below use the sandbox synthesis template. Main uses stack-local references with different logical identifiers. The Scheduler group is dedicated to this stack.
- The five test sign-ups and live suites deferred on 19 December are covered in the 20 December report above. No passwords, verification codes or tokens are included in this report. Do not share the local plaintext credentials file. Use synthetic addresses.

### Local sandbox commands

From the backend worktree with the backend sandbox outputs, run the setup command interactively. Enter the base Gmail address and confirm each alias in the terminal. Run the two checks separately after setup. Both sign in fresh.

```powershell
node --no-experimental-webstorage test/setup-test-users.ts
node --no-experimental-webstorage test/concurrency.ts
node --no-experimental-webstorage test/privacy.ts
```

## Phase 0
- Published the API contract in d621c65. Six routers replace 22 registered functions.
- The contract build passed typecheck, lint, 10 tests and Next build. Twelve local tests pass with router checks.
- docs/api.md now documents all 29 fields, including the new stubs and response envelope.
- Next, measure a warm update and implement Phase A.

### Phase 0 - synthesized backend sandbox statements

#### santagroupslambdaServiceRoleDefaultPolicyE5C141AF

```json
[
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesGroup40C47A04Arn"
    }
  },
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
    }
  }
]
```

#### santawishlistlambdaServiceRoleDefaultPolicyCE6FD760

```json
[
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesGroup40C47A04Arn"
    }
  },
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
    }
  }
]
```

#### santapreferenceslambdaServiceRoleDefaultPolicyB0B91345

```json
[
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesGroup40C47A04Arn"
    }
  },
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
    }
  }
]
```

#### santaexchangelambdaServiceRoleDefaultPolicyEB86E8B4

```json
[
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesGroup40C47A04Arn"
    }
  },
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
    }
  }
]
```

#### santadeliverylambdaServiceRoleDefaultPolicy4A716EAA

```json
[
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesGroup40C47A04Arn"
    }
  },
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
    }
  }
]
```

#### santamessageslambdaServiceRoleDefaultPolicy24AFD16E

```json
[
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesGroup40C47A04Arn"
    }
  },
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
    }
  }
]
```

## Phase A
- Phase 0 stubs deployed to the backend sandbox. Phase A ready for main.
- 14 tests passed locally including budget bounds, input tampering and capacity.
- Updated api.md for groups, invitations, votes, rules, addresses, wishes and OPEN leave.
- Next, measure the watcher and deploy the draw. Router roles use the AWSLambdaBasicExecutionRole logging policy.

### Phase A - synthesized backend sandbox statements

#### santagroupslambdaServiceRoleDefaultPolicyE5C141AF

```json
[
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:PutItem",
      "dynamodb:UpdateItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesGroup40C47A04Arn"
    }
  },
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:Query",
      "dynamodb:PutItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
    }
  },
  {
    "Action": "dynamodb:Query",
    "Effect": "Allow",
    "Resource": {
      "Fn::Join": [
        "",
        [
          {
            "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
          },
          "/index/byUser"
        ]
      ]
    }
  }
]
```

#### santawishlistlambdaServiceRoleDefaultPolicyCE6FD760

```json
[
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:UpdateItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesGroup40C47A04Arn"
    }
  },
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
    }
  },
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:PutItem",
      "dynamodb:DeleteItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesWish7BA49C41Arn"
    }
  },
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:PutItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesDeliveryAddress5A1B45CCArn"
    }
  },
  {
    "Action": "dynamodb:Query",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesAssignment66BAFC04Arn"
    }
  }
]
```

#### santapreferenceslambdaServiceRoleDefaultPolicyB0B91345

```json
[
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:UpdateItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesGroup40C47A04Arn"
    }
  },
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
    }
  },
  {
    "Action": [
      "dynamodb:Query",
      "dynamodb:PutItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesBudgetVoteF7E26C4BArn"
    }
  },
  {
    "Action": [
      "dynamodb:Query",
      "dynamodb:PutItem",
      "dynamodb:DeleteItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesExclusion191BC7FFArn"
    }
  }
]
```

#### santaexchangelambdaServiceRoleDefaultPolicyEB86E8B4

```json
[
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:UpdateItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesGroup40C47A04Arn"
    }
  },
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:PutItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
    }
  },
  {
    "Action": "dynamodb:DeleteItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesBudgetVoteF7E26C4BArn"
    }
  },
  {
    "Action": "dynamodb:DeleteItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesDeliveryAddress5A1B45CCArn"
    }
  },
  {
    "Action": "dynamodb:DeleteItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesWish7BA49C41Arn"
    }
  }
]
```

#### santadeliverylambdaServiceRoleDefaultPolicy4A716EAA

```json
[
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesGroup40C47A04Arn"
    }
  },
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
    }
  }
]
```

#### santamessageslambdaServiceRoleDefaultPolicy24AFD16E

```json
[
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesGroup40C47A04Arn"
    }
  },
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
    }
  }
]
```

## Iteration timing and test identities
- The 22:36:50 IST delivery handler edit reached santa-delivery-lambda at 22:40:17. That is 207 seconds against 286 seconds with 22 functions. A second watcher event queued a repeat synthesis. A local typecheck was running too.
- From santa-backend run node --no-experimental-webstorage test/setup-test-users.ts, then node --no-experimental-webstorage test/concurrency.ts and node --no-experimental-webstorage test/privacy.ts. Run only with backend sandbox outputs.
- Git check-ignore confirms .env.test.local. Keep this plaintext file private. No test sign-ups or sandbox test accounts created by the agent.

## Phase B
- Phase A pushed to main. The sandbox draw uses a single versioned transaction.
- 16 local tests passed including the median fallback and named impossible sets.
- api.md marks runDraw and myGiftee implemented. The ID survives repeat draw requests.
- Next, verify concurrent departures, gift transitions and privacy locally.

### Phase B - synthesized backend sandbox statements

#### santagroupslambdaServiceRoleDefaultPolicyE5C141AF

```json
[
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:PutItem",
      "dynamodb:UpdateItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesGroup40C47A04Arn"
    }
  },
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:Query",
      "dynamodb:PutItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
    }
  },
  {
    "Action": "dynamodb:Query",
    "Effect": "Allow",
    "Resource": {
      "Fn::Join": [
        "",
        [
          {
            "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
          },
          "/index/byUser"
        ]
      ]
    }
  }
]
```

#### santawishlistlambdaServiceRoleDefaultPolicyCE6FD760

```json
[
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:UpdateItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesGroup40C47A04Arn"
    }
  },
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
    }
  },
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:PutItem",
      "dynamodb:DeleteItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesWish7BA49C41Arn"
    }
  },
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:PutItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesDeliveryAddress5A1B45CCArn"
    }
  },
  {
    "Action": "dynamodb:Query",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesAssignment66BAFC04Arn"
    }
  }
]
```

#### santapreferenceslambdaServiceRoleDefaultPolicyB0B91345

```json
[
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:UpdateItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesGroup40C47A04Arn"
    }
  },
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
    }
  },
  {
    "Action": [
      "dynamodb:Query",
      "dynamodb:PutItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesBudgetVoteF7E26C4BArn"
    }
  },
  {
    "Action": [
      "dynamodb:Query",
      "dynamodb:PutItem",
      "dynamodb:DeleteItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesExclusion191BC7FFArn"
    }
  }
]
```

#### santaexchangelambdaServiceRoleDefaultPolicyEB86E8B4

```json
[
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:UpdateItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesGroup40C47A04Arn"
    }
  },
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:PutItem",
      "dynamodb:Query"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
    }
  },
  {
    "Action": [
      "dynamodb:DeleteItem",
      "dynamodb:Query"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesBudgetVoteF7E26C4BArn"
    }
  },
  {
    "Action": "dynamodb:PutItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesAssignment66BAFC04Arn"
    }
  },
  {
    "Action": "dynamodb:Query",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesExclusion191BC7FFArn"
    }
  },
  {
    "Action": "dynamodb:DeleteItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesDeliveryAddress5A1B45CCArn"
    }
  },
  {
    "Action": "dynamodb:DeleteItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesWish7BA49C41Arn"
    }
  }
]
```

#### santadeliverylambdaServiceRoleDefaultPolicy4A716EAA

```json
[
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:UpdateItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesGroup40C47A04Arn"
    }
  },
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
    }
  },
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:PutItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesAssignment66BAFC04Arn"
    }
  },
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesDeliveryAddress5A1B45CCArn"
    }
  },
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesWish7BA49C41Arn"
    }
  }
]
```

#### santamessageslambdaServiceRoleDefaultPolicy24AFD16E

```json
[
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesGroup40C47A04Arn"
    }
  },
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
    }
  }
]
```

## Phase C
- Phase B on main. Phase C covers membership repair, BOUGHT, SENT, one-time notices and received flags.
- 19 tests passed. The local SDK simulation checks 50 draws, two exits, competing edits and privacy across 29 fields.
- api.md marks the Phase C operations implemented. The seven-day TTL uses epoch seconds.
- Next, confirm Hosting and sandbox deployments. Live identity tests await the owner. No redraw affecting more than two givers is committed.

### Phase C - synthesized backend sandbox statements

#### santagroupslambdaServiceRoleDefaultPolicyE5C141AF

```json
[
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:PutItem",
      "dynamodb:UpdateItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesGroup40C47A04Arn"
    }
  },
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:Query",
      "dynamodb:PutItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
    }
  },
  {
    "Action": "dynamodb:Query",
    "Effect": "Allow",
    "Resource": {
      "Fn::Join": [
        "",
        [
          {
            "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
          },
          "/index/byUser"
        ]
      ]
    }
  }
]
```

#### santawishlistlambdaServiceRoleDefaultPolicyCE6FD760

```json
[
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:UpdateItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesGroup40C47A04Arn"
    }
  },
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
    }
  },
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:PutItem",
      "dynamodb:DeleteItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesWish7BA49C41Arn"
    }
  },
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:PutItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesDeliveryAddress5A1B45CCArn"
    }
  },
  {
    "Action": "dynamodb:Query",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesAssignment66BAFC04Arn"
    }
  }
]
```

#### santapreferenceslambdaServiceRoleDefaultPolicyB0B91345

```json
[
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:UpdateItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesGroup40C47A04Arn"
    }
  },
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
    }
  },
  {
    "Action": [
      "dynamodb:Query",
      "dynamodb:PutItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesBudgetVoteF7E26C4BArn"
    }
  },
  {
    "Action": [
      "dynamodb:Query",
      "dynamodb:PutItem",
      "dynamodb:DeleteItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesExclusion191BC7FFArn"
    }
  }
]
```

#### santaexchangelambdaServiceRoleDefaultPolicyEB86E8B4

```json
[
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:UpdateItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesGroup40C47A04Arn"
    }
  },
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:PutItem",
      "dynamodb:Query"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
    }
  },
  {
    "Action": [
      "dynamodb:DeleteItem",
      "dynamodb:Query"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesBudgetVoteF7E26C4BArn"
    }
  },
  {
    "Action": [
      "dynamodb:PutItem",
      "dynamodb:DeleteItem",
      "dynamodb:Query"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesAssignment66BAFC04Arn"
    }
  },
  {
    "Action": "dynamodb:Query",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesExclusion191BC7FFArn"
    }
  },
  {
    "Action": "dynamodb:DeleteItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesDeliveryAddress5A1B45CCArn"
    }
  },
  {
    "Action": [
      "dynamodb:DeleteItem",
      "dynamodb:GetItem",
      "dynamodb:PutItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesWish7BA49C41Arn"
    }
  }
]
```

#### santadeliverylambdaServiceRoleDefaultPolicy4A716EAA

```json
[
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:UpdateItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesGroup40C47A04Arn"
    }
  },
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:PutItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
    }
  },
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:PutItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesAssignment66BAFC04Arn"
    }
  },
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesDeliveryAddress5A1B45CCArn"
    }
  },
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:PutItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesWish7BA49C41Arn"
    }
  }
]
```

#### santamessageslambdaServiceRoleDefaultPolicy24AFD16E

```json
[
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesGroup40C47A04Arn"
    }
  },
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
    }
  }
]
```

### Phase D - synthesized backend sandbox statements

#### santagroupslambdaServiceRoleDefaultPolicyE5C141AF

```json
[
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:PutItem",
      "dynamodb:UpdateItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesGroup40C47A04Arn"
    }
  },
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:Query",
      "dynamodb:PutItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
    }
  },
  {
    "Action": "dynamodb:Query",
    "Effect": "Allow",
    "Resource": {
      "Fn::Join": [
        "",
        [
          {
            "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
          },
          "/index/byUser"
        ]
      ]
    }
  },
  {
    "Action": [
      "scheduler:CreateSchedule",
      "scheduler:DeleteSchedule"
    ],
    "Effect": "Allow",
    "Resource": {
      "Fn::Join": [
        "",
        [
          "arn:",
          {
            "Ref": "AWS::Partition"
          },
          ":scheduler:",
          {
            "Ref": "AWS::Region"
          },
          ":",
          {
            "Ref": "AWS::AccountId"
          },
          ":schedule/",
          {
            "Ref": "DrawSchedules"
          },
          "/draw-*"
        ]
      ]
    }
  },
  {
    "Action": "iam:PassRole",
    "Condition": {
      "StringEquals": {
        "iam:PassedToService": "scheduler.amazonaws.com"
      }
    },
    "Effect": "Allow",
    "Resource": {
      "Fn::GetAtt": [
        "DrawInvocation07436DCF",
        "Arn"
      ]
    }
  }
]
```

#### santawishlistlambdaServiceRoleDefaultPolicyCE6FD760

```json
[
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:UpdateItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesGroup40C47A04Arn"
    }
  },
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
    }
  },
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:PutItem",
      "dynamodb:DeleteItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesWish7BA49C41Arn"
    }
  },
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:PutItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesDeliveryAddress5A1B45CCArn"
    }
  },
  {
    "Action": "dynamodb:Query",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesAssignment66BAFC04Arn"
    }
  }
]
```

#### santapreferenceslambdaServiceRoleDefaultPolicyB0B91345

```json
[
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:UpdateItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesGroup40C47A04Arn"
    }
  },
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
    }
  },
  {
    "Action": [
      "dynamodb:Query",
      "dynamodb:PutItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesBudgetVoteF7E26C4BArn"
    }
  },
  {
    "Action": [
      "dynamodb:Query",
      "dynamodb:PutItem",
      "dynamodb:DeleteItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesExclusion191BC7FFArn"
    }
  }
]
```

#### santaexchangelambdaServiceRoleDefaultPolicyEB86E8B4

```json
[
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:UpdateItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesGroup40C47A04Arn"
    }
  },
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:PutItem",
      "dynamodb:Query"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
    }
  },
  {
    "Action": [
      "dynamodb:DeleteItem",
      "dynamodb:Query"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesBudgetVoteF7E26C4BArn"
    }
  },
  {
    "Action": [
      "dynamodb:PutItem",
      "dynamodb:DeleteItem",
      "dynamodb:Query"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesAssignment66BAFC04Arn"
    }
  },
  {
    "Action": "dynamodb:Query",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesExclusion191BC7FFArn"
    }
  },
  {
    "Action": "dynamodb:DeleteItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesDeliveryAddress5A1B45CCArn"
    }
  },
  {
    "Action": [
      "dynamodb:DeleteItem",
      "dynamodb:GetItem",
      "dynamodb:PutItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesWish7BA49C41Arn"
    }
  }
]
```

#### santadeliverylambdaServiceRoleDefaultPolicy4A716EAA

```json
[
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:UpdateItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesGroup40C47A04Arn"
    }
  },
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:PutItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
    }
  },
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:PutItem",
      "dynamodb:Query"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesAssignment66BAFC04Arn"
    }
  },
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesDeliveryAddress5A1B45CCArn"
    }
  },
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:PutItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesWish7BA49C41Arn"
    }
  }
]
```

#### santamessageslambdaServiceRoleDefaultPolicy24AFD16E

```json
[
  {
    "Action": [
      "dynamodb:GetItem",
      "dynamodb:UpdateItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesGroup40C47A04Arn"
    }
  },
  {
    "Action": "dynamodb:GetItem",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesMembershipE6E55D15Arn"
    }
  },
  {
    "Action": "dynamodb:Query",
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesAssignment66BAFC04Arn"
    }
  },
  {
    "Action": [
      "dynamodb:Query",
      "dynamodb:GetItem",
      "dynamodb:PutItem"
    ],
    "Effect": "Allow",
    "Resource": {
      "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesNestedStackExchangeTablesNestedStackResource8BABD534Outputsamplifysecretsantasortedbackendsandboxadd0e433bfExchangeTablesQuestion84F205E5Arn"
    }
  }
]
```

#### DrawInvocation07436DCF

```json
{
  "AssumeRolePolicyDocument": {
    "Statement": [
      {
        "Action": "sts:AssumeRole",
        "Condition": {
          "StringEquals": {
            "aws:SourceAccount": {
              "Ref": "AWS::AccountId"
            }
          },
          "ArnEquals": {
            "aws:SourceArn": {
              "Fn::GetAtt": [
                "DrawSchedules",
                "Arn"
              ]
            }
          }
        },
        "Effect": "Allow",
        "Principal": {
          "Service": "scheduler.amazonaws.com"
        }
      }
    ],
    "Version": "2012-10-17"
  },
  "Policies": [
    {
      "PolicyDocument": {
        "Statement": [
          {
            "Action": "lambda:InvokeFunction",
            "Effect": "Allow",
            "Resource": {
              "Fn::GetAtt": [
                "santaexchangelambdaAA9E9E84",
                "Arn"
              ]
            }
          }
        ],
        "Version": "2012-10-17"
      },
      "PolicyName": "InvokeDraw"
    }
  ],
  "Tags": [
    {
      "Key": "amplify:deployment-type",
      "Value": "sandbox"
    },
    {
      "Key": "created-by",
      "Value": "amplify"
    }
  ]
}
```

## Phase D
- Main jobs 4 through 7 succeeded for router consolidation, A, B and C respectively.
- Local integration tests simulate the organiser and scheduler racing on a new group, reveal dates and matched-only replies.
- Updated api.md for revealSanta and both question list names, creation and replies.
- Next, check deployment status and record the final table. Real email verification and live concurrency tests remain user-run.

## UI requests, 20 December

- Added isMe, the minimum-member detail code, invite timing and organiser-only counts. Existing GraphQL signatures are unchanged.
- Integration tests cover same-name users, a departed member, locked previews, member totals, private sent counts and missing caller permissions.
- The previous timing figures and simulation results above remain separate from live tests. The owner confirmed the test users on 20 December.
- Commit f721816 removed the 22 inactive handler/resource pairs and shared stub.
- getGroup now uses the exchange router. The generated AppSync invocation policy changed target inside the stack. Router grants and the Scheduler role are unchanged.

### FnGetGroupLambdaDataSourceServiceRoleDefaultPolicyEED3ADBF

```json
[
  {
    "Action": "lambda:InvokeFunction",
    "Effect": "Allow",
    "Resource": [
      {
        "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfdatasantaexchangelambda356FAC0CArn"
      },
      {
        "Fn::Join": [
          "",
          [
            {
              "Ref": "referencetoamplifysecretsantasortedbackendsandboxadd0e433bfdatasantaexchangelambda356FAC0CArn"
            },
            ":*"
          ]
        ]
      }
    ]
  }
]
```
