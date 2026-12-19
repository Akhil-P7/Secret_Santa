import { defineFunction } from "@aws-amplify/backend";

export const messages = defineFunction({
  name: "santa-messages",
  runtime: 22,
  timeoutSeconds: 25,
  resourceGroupName: "data",
});
