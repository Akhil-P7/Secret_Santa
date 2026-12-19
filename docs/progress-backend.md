# Backend progress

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
