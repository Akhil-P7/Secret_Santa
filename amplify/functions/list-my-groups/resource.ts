import { defineFunction } from "@aws-amplify/backend";

export const listMyGroups = defineFunction({
  name: "list-my-groups",
  runtime: 22,
  resourceGroupName: "data",
});
