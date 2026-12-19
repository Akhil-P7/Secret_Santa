import { defineFunction } from "@aws-amplify/backend";

export const groups = defineFunction({
  name: "santa-groups",
  runtime: 22,
  timeoutSeconds: 25,
  resourceGroupName: "data",
});
