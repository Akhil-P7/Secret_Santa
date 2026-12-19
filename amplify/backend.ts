import { defineBackend } from "@aws-amplify/backend";
import { PolicyStatement } from "aws-cdk-lib/aws-iam";
import { auth } from "./auth/resource";
import { data } from "./data/resource";
import { createTables } from "./data/tables";
import { groups } from "./functions/groups/resource";
import { wishlist } from "./functions/wishlist/resource";
import { preferences } from "./functions/preferences/resource";
import { exchange } from "./functions/exchange/resource";
import { delivery } from "./functions/delivery/resource";
import { messages } from "./functions/messages/resource";

const functions = { groups, wishlist, preferences, exchange, delivery, messages };
const backend = defineBackend({ auth, data, ...functions });
backend.auth.resources.cfnResources.cfnUserPool.userPoolTier = "LITE";
const tables = createTables(backend.createStack("ExchangeTables"));

type Action = "GetItem" | "PutItem" | "DeleteItem" | "Query" | "UpdateItem";
type Permissions = Partial<Record<keyof typeof tables, Action[]>>;

function grant(router: keyof typeof functions, permissions: Permissions) {
  const fn = backend[router];
  for (const name of Object.keys(permissions) as (keyof typeof tables)[]) {
    const table = tables[name];
    fn.addEnvironment(name.toUpperCase() + "_TABLE", table.tableName);
    fn.resources.lambda.addToRolePolicy(new PolicyStatement({
      actions: permissions[name]!.map(action => "dynamodb:" + action),
      resources: [table.tableArn],
    }));
  }
}

const read: Permissions = { Group: ["GetItem"], Membership: ["GetItem"] };
const write: Permissions = { ...read, Group: ["GetItem","UpdateItem"] };
grant("groups", {
  Group: ["GetItem","PutItem","UpdateItem"], Membership: ["GetItem","Query","PutItem"],
});
backend.groups.resources.lambda.addToRolePolicy(new PolicyStatement({
  actions: ["dynamodb:Query"], resources: [tables.Membership.tableArn + "/index/byUser"],
}));
grant("wishlist", {
  ...write, Wish: ["GetItem","PutItem","DeleteItem"], DeliveryAddress: ["GetItem","PutItem"],
  Assignment: ["Query"],
});
grant("preferences", {
  ...write, BudgetVote: ["Query","PutItem"], Exclusion: ["Query","PutItem","DeleteItem"],
});
grant("exchange", {
  ...write, Membership: ["GetItem","PutItem","Query"], BudgetVote: ["DeleteItem","Query"],
  Assignment: ["PutItem","DeleteItem","Query"], Exclusion: ["Query"],
  DeliveryAddress: ["DeleteItem"], Wish: ["DeleteItem","GetItem","PutItem"],
});
grant("delivery", {
  ...write, Membership: ["GetItem","PutItem"], Assignment: ["GetItem","PutItem"],
  DeliveryAddress: ["GetItem"], Wish: ["GetItem","PutItem"],
});
grant("messages", read);
if (backend.groups.resources.lambda.stack.node.tryGetContext("amplify-backend-type")==="sandbox") {
  backend.addOutput({custom:{sandboxIdentifier:backend.groups.resources.lambda.stack.stackName}});
}
