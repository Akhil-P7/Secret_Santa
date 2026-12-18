import { defineFunction } from "@aws-amplify/backend";

export const removeExclusion = defineFunction({
  name: "remove-exclusion",
  runtime: 22,
  resourceGroupName: "data",
});
