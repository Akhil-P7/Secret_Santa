import { defineFunction } from "@aws-amplify/backend";

export const updateGiftStatus = defineFunction({
  name: "update-gift-status",
  runtime: 22,
  resourceGroupName: "data",
});
