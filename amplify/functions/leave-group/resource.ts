import { defineFunction } from "@aws-amplify/backend";

export const leaveGroup = defineFunction({
  name: "leave-group",
  runtime: 22,
  resourceGroupName: "data",
});
