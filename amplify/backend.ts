import { defineBackend } from "@aws-amplify/backend";
import { PolicyStatement } from "aws-cdk-lib/aws-iam";
import { auth } from "./auth/resource";
import { data } from "./data/resource";
import { createTables } from "./data/tables";
import { createGroup } from "./functions/create-group/resource";
import { getGroup } from "./functions/get-group/resource";
import { listGroupMembers } from "./functions/list-group-members/resource";
import { joinGroup } from "./functions/join-group/resource";
import { castBudgetVote } from "./functions/cast-budget-vote/resource";
import { getBudgetSummary } from "./functions/get-budget-summary/resource";
import { saveAddress } from "./functions/save-address/resource";
import { runDraw } from "./functions/run-draw/resource";
import { myGiftee } from "./functions/my-giftee/resource";
import { updateGiftStatus } from "./functions/update-gift-status/resource";
import { leaveGroup } from "./functions/leave-group/resource";
import { removeMember } from "./functions/remove-member/resource";
import { revealSanta } from "./functions/reveal-santa/resource";
import { listMyWishes } from "./functions/list-my-wishes/resource";
import { listExclusions } from "./functions/list-exclusions/resource";
import { addExclusion } from "./functions/add-exclusion/resource";
import { removeExclusion } from "./functions/remove-exclusion/resource";
import { updateDisplayName } from "./functions/update-display-name/resource";
import { listMyGroups } from "./functions/list-my-groups/resource";
import { listQuestions } from "./functions/list-questions/resource";
import { askQuestion } from "./functions/ask-question/resource";
import { answerQuestion } from "./functions/answer-question/resource";

const functions = {
  createGroup,
  getGroup,
  listGroupMembers,
  joinGroup,
  castBudgetVote,
  getBudgetSummary,
  saveAddress,
  runDraw,
  myGiftee,
  updateGiftStatus,
  leaveGroup,
  removeMember,
  revealSanta,
  listMyWishes,
  listExclusions,
  addExclusion,
  removeExclusion,
  updateDisplayName,
  listMyGroups,
  listQuestions,
  askQuestion,
  answerQuestion,
};
const backend = defineBackend({ auth, data, ...functions });
// Email verification at registration and password sign-in both fit Cognito Lite.
backend.auth.resources.cfnResources.cfnUserPool.userPoolTier = "LITE";
const tables = createTables(backend.createStack("ExchangeTables"));

type Action = "GetItem" | "PutItem" | "UpdateItem" | "DeleteItem" | "Query" | "ConditionCheckItem";
type Permissions = Partial<Record<keyof typeof tables, Action[]>>;

function grant(operation: keyof typeof functions, permissions: Permissions) {
  const fn = backend[operation];
  for (const name of Object.keys(permissions) as (keyof typeof tables)[]) {
    const actions = permissions[name];
    if (!actions) continue;
    const table = tables[name];
    fn.addEnvironment(`${name.toUpperCase()}_TABLE`, table.tableName);
    fn.resources.lambda.addToRolePolicy(new PolicyStatement({
      actions: actions.map(action => `dynamodb:${action}`),
      resources: [table.tableArn],
    }));
  }
}

const member: Permissions = { Membership: ["GetItem"] };
const withGroup: Permissions = { ...member, Group: ["GetItem"] };
grant("createGroup", { Group: ["PutItem"], Membership: ["PutItem"] });
grant("joinGroup", { Group: ["GetItem", "ConditionCheckItem"], Membership: ["PutItem"] });
grant("getGroup", withGroup);
grant("listGroupMembers", { Membership: ["GetItem", "Query"] });
grant("updateDisplayName", { Membership: ["GetItem", "UpdateItem"] });
grant("listMyGroups", { Group: ["GetItem"] });
// Listing groups needs only the caller's byUser partition, never a membership table scan.
backend.listMyGroups.addEnvironment("MEMBERSHIP_TABLE", tables.Membership.tableName);
backend.listMyGroups.resources.lambda.addToRolePolicy(new PolicyStatement({
  actions: ["dynamodb:Query"],
  resources: [`${tables.Membership.tableArn}/index/byUser`],
}));

grant("listMyWishes", { ...member, Wish: ["Query"] });
grant("listExclusions", { ...withGroup, Exclusion: ["Query"] });
grant("addExclusion", { ...withGroup, Exclusion: ["PutItem"] });
grant("removeExclusion", { ...withGroup, Exclusion: ["DeleteItem"] });
grant("castBudgetVote", {
  ...member, Group: ["GetItem", "ConditionCheckItem"], BudgetVote: ["PutItem"],
});
grant("getBudgetSummary", { ...withGroup, BudgetVote: ["Query"] });
grant("saveAddress", {
  ...withGroup, Assignment: ["Query", "ConditionCheckItem"], DeliveryAddress: ["PutItem"],
});
grant("runDraw", {
  Group: ["GetItem", "UpdateItem"], Membership: ["GetItem", "Query"],
  BudgetVote: ["Query"], Exclusion: ["Query"], Assignment: ["PutItem"],
});
grant("myGiftee", {
  ...withGroup, Assignment: ["GetItem"], Wish: ["Query"], DeliveryAddress: ["GetItem"],
});
grant("updateGiftStatus", {
  ...member, Assignment: ["GetItem", "UpdateItem"], Wish: ["UpdateItem"],
});
const repair: Permissions = {
  Group: ["GetItem", "UpdateItem"], Membership: ["GetItem", "UpdateItem"],
  Assignment: ["Query", "UpdateItem", "DeleteItem"], Exclusion: ["Query"],
};
grant("leaveGroup", repair);
grant("removeMember", repair);
grant("revealSanta", { ...withGroup, Assignment: ["Query"] });

const messaging: Permissions = { ...member, Assignment: ["Query"] };
grant("listQuestions", { ...messaging, Question: ["Query"] });
grant("askQuestion", { ...messaging, Question: ["PutItem"] });
grant("answerQuestion", { ...messaging, Question: ["GetItem", "UpdateItem"] });

// TODO: have createGroup schedule runDraw at lockAt when automatic draws are implemented.
