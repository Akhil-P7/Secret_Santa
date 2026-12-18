import { defineFunction } from "@aws-amplify/backend";

export const myGiftee = defineFunction({
  name: "my-giftee",
  runtime: 22,
  resourceGroupName: "data",
});
