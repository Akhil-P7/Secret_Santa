import { defineFunction } from "@aws-amplify/backend";

export const addExclusion = defineFunction({
  name: "add-exclusion",
  runtime: 22,
  resourceGroupName: "data",
});
