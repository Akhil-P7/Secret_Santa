import { defineFunction } from "@aws-amplify/backend";

export const updateDisplayName = defineFunction({
  name: "update-display-name",
  runtime: 22,
  resourceGroupName: "data",
});
