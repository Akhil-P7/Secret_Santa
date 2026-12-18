import { defineFunction } from "@aws-amplify/backend";

export const removeMember = defineFunction({
  name: "remove-member",
  runtime: 22,
  resourceGroupName: "data",
});
