import { defineFunction } from "@aws-amplify/backend";

export const exchange = defineFunction({
  name: "santa-exchange",
  runtime: 22,
  timeoutSeconds: 25,
  resourceGroupName: "data",
});
