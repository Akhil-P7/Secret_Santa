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
