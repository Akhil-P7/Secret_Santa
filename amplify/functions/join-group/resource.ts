import { defineFunction } from "@aws-amplify/backend";

export const joinGroup = defineFunction({
  name: "join-group",
  runtime: 22,
  resourceGroupName: "data",
});
