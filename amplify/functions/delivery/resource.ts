import { defineFunction } from "@aws-amplify/backend";

export const delivery = defineFunction({
  name: "santa-delivery",
  runtime: 22,
  timeoutSeconds: 25,
  resourceGroupName: "data",
});
