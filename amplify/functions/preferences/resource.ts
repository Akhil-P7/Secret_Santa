import { defineFunction } from "@aws-amplify/backend";

export const preferences = defineFunction({
  name: "santa-preferences",
  runtime: 22,
  timeoutSeconds: 25,
  resourceGroupName: "data",
});
