import { defineFunction } from "@aws-amplify/backend";

export const wishlist = defineFunction({
  name: "santa-wishlist",
  runtime: 22,
  timeoutSeconds: 25,
  resourceGroupName: "data",
});
