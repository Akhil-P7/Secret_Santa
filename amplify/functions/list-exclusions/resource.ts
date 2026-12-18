import { defineFunction } from "@aws-amplify/backend";

export const listExclusions = defineFunction({
  name: "list-exclusions",
  runtime: 22,
  resourceGroupName: "data",
});
