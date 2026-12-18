import { defineFunction } from "@aws-amplify/backend";

export const listGroupMembers = defineFunction({
  name: "list-group-members",
  runtime: 22,
  resourceGroupName: "data",
});
