import { defineFunction } from "@aws-amplify/backend";

export const listMyWishes = defineFunction({
  name: "list-my-wishes",
  runtime: 22,
  resourceGroupName: "data",
});
